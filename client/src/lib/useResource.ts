import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "./api";

export function useResource<T extends { id: string }>(path: string, key: string, pageSize = 50) {
  const [items, setItems] = useState<T[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const [draft, setDraft] = useState(q);

  useEffect(() => {
    setDraft(q);
  }, [q]);

  useEffect(() => {
    if (draft === q) return;
    const handle = window.setTimeout(() => {
      setPage(1);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const value = draft.trim();
          if (value) next.set("q", value);
          else next.delete("q");
          return next;
        },
        { replace: true }
      );
    }, 250);
    return () => window.clearTimeout(handle);
  }, [draft, q, setSearchParams]);

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page: String(page), limit: String(pageSize) });
    if (q) qs.set("q", q);
    api<Record<string, unknown>>(`${path}?${qs}`)
      .then((d) => {
        setItems((d[key] as T[]) || []);
        setTotal(Number(d.total || 0));
        setPages(Number(d.pages || 1));
        setError(null);
      })
      .catch((e) => setError((e as Error).message));
  }, [path, key, page, pageSize, q]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(fn: () => Promise<unknown>) {
    setSaving(true);
    setError(null);
    try {
      const result = await fn();
      load();
      return result ?? true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function create(body: unknown) {
    return run(() => api(path, { method: "POST", body: JSON.stringify(body) }));
  }

  async function update(id: string, body: unknown) {
    return run(() => api(`${path}/${id}`, { method: "PUT", body: JSON.stringify(body) }));
  }

  async function remove(id: string, message = "Remove this record?") {
    if (!confirm(message)) return false;
    return run(() => api(`${path}/${id}`, { method: "DELETE" }));
  }

  return { items, load, saving, error, setError, q, draft, setDraft, create, update, remove, page, setPage, total, pages };
}

import { useEffect, useState } from "react";
import { Upload, Eye, FileText } from "lucide-react";
import { PageHeader, PageError } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions from "../components/ui/RowActions";
import { api, readFileAsDataUrl } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";
import Pagination from "../components/ui/Pagination";

interface MediaItem {
  id: string;
  filename: string;
  project: string;
  date: string;
  category: string;
  visibility: string;
  type: string;
  url?: string;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const empty = {
  filename: "",
  project: "",
  category: "PROGRESS PHOTOS",
  visibility: "Partner",
  type: "image",
  url: "",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function MediaPage() {
  const { canWritePrograms } = useAuth();
  const { items: media, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<MediaItem>("/media", "media");
  const [projects, setProjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MediaItem | null>(null);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    api<{ projects: Array<{ title: string }> }>("/projects").then((d) =>
      setProjects(d.projects.map((p) => p.title))
    );
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(m: MediaItem) {
    setEditing(m);
    setForm({
      filename: m.filename,
      project: m.project,
      category: m.category,
      visibility: m.visibility,
      type: m.type,
      url: m.url || "",
      recordYear: String(m.recordYear || thisYear()),
      timeline: m.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    const type = file.type.startsWith("video")
      ? "video"
      : file.type.startsWith("image")
        ? "image"
        : "document";
    setForm((f) => ({ ...f, filename: file.name, url, type }));
  }

  function payload() {
    return {
      ...form,
      url: form.url || undefined,
      date:
        editing?.date ||
        (Number(form.recordYear) === thisYear()
          ? new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          : new Date(Number(form.recordYear), 0, 1).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })),
    };
  }

  async function save() {
    const ok = editing ? await update(editing.id, payload()) : await create(payload());
    if (ok) {
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  return (
    <div>
      <PageHeader
        label="Media Library"
        title="Photos, Videos & Proof"
        description="Files keep a year in the ID, such as MED-2022-006 for an old photo and MED-2026-002 for a new one. Replacing details creates the next version."
        action={
          canWritePrograms ? (
            <button className="btn-dark" onClick={startCreate}>
              <Upload className="h-4 w-4" /> Add Media
            </button>
          ) : undefined
        }
      />

      {!open && <PageError message={error} />}

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-brown-muted">{media.length} files linked to projects</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media.map((m) => (
          <div key={m.id} className="card overflow-hidden">
            <div className="relative aspect-[4/3] bg-slate-100">
              {m.url && m.type !== "document" ? (
                <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <FileText className="h-12 w-12 text-slate-300" />
                </div>
              )}
              <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                {m.category}
              </span>
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-medium text-slate-900">{m.filename}</p>
              <p className="font-mono text-[11px] text-brown-muted">{recordLabel(m)}</p>
              <p className="text-xs text-slate-400">{m.project}</p>
              <p className="text-xs text-slate-400">{m.date}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="badge-yellow">
                  <Eye className="h-3 w-3" /> {m.visibility}
                </span>
                {canWritePrograms && (
                  <RowActions onEdit={() => startEdit(m)} onDelete={() => void remove(m.id, "Remove this media item?")} />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination page={page} pages={pages} total={total} onPage={setPage} />

      <FormModal
        open={open}
        title={editing ? "Edit Media" : "Add Media"}
        description="Upload an image or attach a public file URL."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Add Media"}
      >
        {error && <p className="text-sm text-brand-red">{error}</p>}
        <RecordTimelineFields
          year={form.recordYear}
          timeline={form.timeline}
          locked={Boolean(editing)}
          version={editing?.version}
          revisions={editing?.revisions}
          onYear={(recordYear) => setForm({ ...form, recordYear })}
          onTimeline={(timeline) => setForm({ ...form, timeline })}
        />
        <Field label="File">
          <input
            className="input-field"
            type="file"
            accept="image/*,video/*,.pdf"
            onChange={(e) => void onFile(e.target.files?.[0])}
          />
        </Field>
        <Field label="Filename">
          <input
            className="input-field"
            required
            placeholder="cm90-roof.jpg"
            value={form.filename}
            onChange={(e) => setForm({ ...form, filename: e.target.value })}
          />
        </Field>
        <Field label="Project">
          <input
            className="input-field"
            list="media-projects"
            required
            value={form.project}
            onChange={(e) => setForm({ ...form, project: e.target.value })}
          />
          <datalist id="media-projects">
            {projects.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <select
              className="input-field"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option>BEFORE PHOTOS</option>
              <option>PROGRESS PHOTOS</option>
              <option>AFTER PHOTOS</option>
              <option>VIDEOS</option>
              <option>INVOICES</option>
              <option>PAYMENT PROOFS</option>
              <option>DONATION RECEIPTS</option>
            </select>
          </Field>
          <Field label="Type">
            <select
              className="input-field"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="document">Document</option>
            </select>
          </Field>
        </div>
        <Field label="Image / file URL (optional)">
          <input
            className="input-field"
            placeholder="https://… or leave blank after upload"
            value={form.url.startsWith("data:") ? "" : form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
          />
        </Field>
        <Field label="Visibility">
          <select
            className="input-field"
            value={form.visibility}
            onChange={(e) => setForm({ ...form, visibility: e.target.value })}
          >
            <option>Partner</option>
            <option>Internal</option>
          </select>
        </Field>
      </FormModal>
    </div>
  );
}

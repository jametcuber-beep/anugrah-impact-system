import { useState } from "react";
import { Plus, MapPin, Eye, EyeOff } from "lucide-react";
import { PageHeader, PageError } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions from "../components/ui/RowActions";
import { formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";
import Pagination from "../components/ui/Pagination";

interface Project {
  id: string;
  category: string;
  title: string;
  location: string;
  status: string;
  progress: number;
  target: number;
  received: number;
  used: number;
  visibility: string;
  latestUpdate: string;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const statusClass: Record<string, string> = {
  "In Progress": "badge-orange",
  Planned: "badge-blue",
  Completed: "badge-green",
};

const empty = {
  category: "",
  title: "",
  location: "",
  status: "Planned",
  target: "",
  visibility: "Partner",
  latestUpdate: "Planning phase",
  recordYear: String(thisYear()),
  timeline: "Planned" as Timeline,
};

export default function ProjectsPage() {
  const { canWritePrograms } = useAuth();
  const { items: projects, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Project>("/projects", "projects");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState(empty);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(p: Project) {
    setEditing(p);
    setForm({
      category: p.category,
      title: p.title,
      location: p.location,
      status: p.status,
      target: String(p.target || 0),
      visibility: p.visibility,
      latestUpdate: p.latestUpdate || "Planning phase",
      recordYear: String(p.recordYear || thisYear()),
      timeline: p.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const payload = {
      category: form.category.toUpperCase() || "GENERAL",
      title: form.title,
      location: form.location,
      status: form.status,
      target: Number(form.target) || 0,
      visibility: form.visibility,
      latestUpdate: form.latestUpdate || "Planning phase",
      recordYear: Number(form.recordYear),
      timeline: form.timeline,
    };
    const ok = editing
      ? await update(editing.id, payload)
      : await create({ ...payload, progress: 0, received: 0, used: 0 });
    if (ok) {
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  return (
    <div>
      <PageHeader
        label="Projects"
        title="Field Projects & Funding"
        description="Received and used funds follow the ledger. Choose Historical for work already finished, Current for live projects, or Planned for a future year such as PRJ-2027-001. The ID stays the same when you save a new version."
        action={
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-slate-200 p-0.5 text-sm">
              {(["cards", "table"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 capitalize ${view === v ? "bg-slate-900 text-white" : "text-slate-500"}`}
                >
                  {v}
                </button>
              ))}
            </div>
            {canWritePrograms && (
              <button className="btn-dark" onClick={startCreate}>
                <Plus className="h-4 w-4" /> Add Project
              </button>
            )}
          </div>
        }
      />

      {!open && <PageError message={error} />}

      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm text-slate-400">{projects.length} projects</span>
      </div>

      {view === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {p.category}
                </span>
                <div className="flex items-center gap-2">
                  <span className={statusClass[p.status] || "badge-gray"}>{p.status}</span>
                  {canWritePrograms && (
                    <RowActions onEdit={() => startEdit(p)} onDelete={() => void remove(p.id, "Remove this project?")} />
                  )}
                </div>
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{p.title}</h3>
              <p className="font-mono text-[11px] text-brown-muted">{recordLabel(p)}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3 w-3" /> {p.location}
              </p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span className="font-semibold">{p.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Target</p>
                  <p className="text-xs font-semibold">{formatRupiah(p.target)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Received</p>
                  <p className="text-xs font-semibold text-emerald-600">{formatRupiah(p.received)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Used</p>
                  <p className="text-xs font-semibold text-orange-500">{formatRupiah(p.used)}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                {p.visibility === "Partner" ? (
                  <span className="badge-yellow">
                    <Eye className="h-3 w-3" /> Partner
                  </span>
                ) : (
                  <span className="badge-gray">
                    <EyeOff className="h-3 w-3" /> Internal
                  </span>
                )}
                <p className="max-w-[160px] truncate text-xs text-slate-400">{p.latestUpdate}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50/50">
              <tr>
                {["Title", "Location", "Status", "Progress", "Target", "Received", "Used", ""].map((h) => (
                  <th
                    key={h || "a"}
                    className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3 font-medium">{p.title}</td>
                  <td className="px-5 py-3">{p.location}</td>
                  <td className="px-5 py-3">
                    <span className={statusClass[p.status]}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3">{p.progress}%</td>
                  <td className="px-5 py-3">{formatRupiah(p.target)}</td>
                  <td className="px-5 py-3 text-emerald-600">{formatRupiah(p.received)}</td>
                  <td className="px-5 py-3 text-orange-500">{formatRupiah(p.used)}</td>
                  <td className="px-5 py-3">
                    {canWritePrograms ? (
                      <RowActions onEdit={() => startEdit(p)} onDelete={() => void remove(p.id, "Remove this project?")} />
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pages={pages} total={total} onPage={setPage} />

      <FormModal
        open={open}
        title={editing ? "Edit Project" : "Add Project"}
        description="Link category to a program name so donation totals roll up correctly."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Add Project"}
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
        <Field label="Title">
          <input
            className="input-field"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category / program">
            <input
              className="input-field"
              placeholder="e.g. GoodNews"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </Field>
          <Field label="Location">
            <input
              className="input-field"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Funding target (Rp)">
          <input
            className="input-field"
            type="number"
            min={0}
            required
            value={form.target}
            onChange={(e) => setForm({ ...form, target: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Planned</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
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
        </div>
      </FormModal>
    </div>
  );
}

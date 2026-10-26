import { useEffect, useState } from "react";
import { Plus, Eye, EyeOff, Image } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import { api } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";

interface Update {
  id: string;
  title: string;
  project: string;
  date: string;
  progress: number;
  status: string;
  visibility: string;
  media: number;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const empty = {
  title: "",
  project: "",
  progress: "0",
  status: "Draft",
  visibility: "Partner",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function UpdatesPage() {
  const { canWritePrograms } = useAuth();
  const { items: updates, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Update>("/updates", "updates");
  const [projects, setProjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Update | null>(null);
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

  function startEdit(u: Update) {
    setEditing(u);
    setForm({
      title: u.title,
      project: u.project,
      progress: String(u.progress || 0),
      status: u.status,
      visibility: u.visibility,
      recordYear: String(u.recordYear || thisYear()),
      timeline: u.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  function payload() {
    return {
      title: form.title,
      project: form.project,
      progress: Number(form.progress) || 0,
      status: form.status,
      visibility: form.visibility,
      recordYear: Number(form.recordYear),
      timeline: form.timeline,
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
        label="Project Updates"
        title="Updates & Field Reports"
        description="The ID uses the year of the field report, such as UPD-2025-008. A correction keeps that ID and becomes the next version."
        action={
          canWritePrograms ? (
            <button className="btn-dark" onClick={startCreate}>
              <Plus className="h-4 w-4" /> New Update
            </button>
          ) : undefined
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap count={`${updates.length} updates`} page={page} pages={pages} total={total} onPage={setPage}>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Record ID</Th>
              <Th>Title</Th>
              <Th>Project</Th>
              <Th>Date</Th>
              <Th>Progress</Th>
              <Th>Status</Th>
              <Th>Visibility</Th>
              <Th>Media</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {updates.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{recordLabel(u)}</Td>
                <Td className="max-w-xs font-medium">{u.title}</Td>
                <Td>{u.project}</Td>
                <Td>{u.date}</Td>
                <Td>{u.progress}%</Td>
                <Td>
                  <span className={u.status === "Published" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={u.status === "Published" ? "bg-emerald-500" : "bg-slate-400"} /> {u.status}
                  </span>
                </Td>
                <Td>
                  {u.visibility === "Partner" ? (
                    <span className="badge-yellow">
                      <Eye className="h-3 w-3" /> Partner
                    </span>
                  ) : (
                    <span className="badge-gray">
                      <EyeOff className="h-3 w-3" /> Internal
                    </span>
                  )}
                </Td>
                <Td>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Image className="h-4 w-4" /> {u.media}
                  </span>
                </Td>
                <Td>
                  {canWritePrograms ? (
                    <RowActions onEdit={() => startEdit(u)} onDelete={() => void remove(u.id, "Remove this update?")}>
                      {u.status !== "Published" && (
                        <ActionLink label="Publish" onClick={() => void update(u.id, { status: "Published" })} />
                      )}
                    </RowActions>
                  ) : (
                    "—"
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>

      <FormModal
        open={open}
        title={editing ? "Edit Update" : "New Update"}
        description="Share a field report or progress note."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Create Update"}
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
        <Field label="Project">
          <input
            className="input-field"
            list="update-projects"
            required
            value={form.project}
            onChange={(e) => setForm({ ...form, project: e.target.value })}
          />
          <datalist id="update-projects">
            {projects.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Progress %">
            <input
              className="input-field"
              type="number"
              min={0}
              max={100}
              value={form.progress}
              onChange={(e) => setForm({ ...form, progress: e.target.value })}
            />
          </Field>
          <Field label="Status">
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Draft</option>
              <option>Published</option>
            </select>
          </Field>
        </div>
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

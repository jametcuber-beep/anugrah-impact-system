import { useState } from "react";
import { Plus, Eye, EyeOff, Search } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions from "../components/ui/RowActions";
import { formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";

interface Program {
  id: string;
  name: string;
  description: string;
  lead: string;
  activeProjects: number;
  totalProjects: number;
  totalDonations: number;
  status: string;
  visibility: string;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const empty = {
  name: "",
  description: "",
  lead: "",
  status: "Active",
  visibility: "Partner",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function ProgramsPage() {
  const { canWritePrograms } = useAuth();
  const { items: programs, draft, setDraft, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Program>("/programs", "programs");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);
  const [form, setForm] = useState(empty);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(p: Program) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || "",
      lead: p.lead || "",
      status: p.status,
      visibility: p.visibility,
      recordYear: String(p.recordYear || thisYear()),
      timeline: p.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const ok = editing
      ? await update(editing.id, form)
      : await create({ ...form, activeProjects: 0, totalProjects: 0, totalDonations: 0 });
    if (ok) {
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  return (
    <div>
      <PageHeader
        label="Programs"
        title="Manage Anugrah Programs"
        description="Each program groups related projects. The ID includes the timeline year, such as PRG-2019-002 for older work and PRG-2027-001 for a future program. Saving again keeps the ID and raises the version."
        action={
          canWritePrograms ? (
            <button className="btn-dark" onClick={startCreate}>
              <Plus className="h-4 w-4" /> Add Program
            </button>
          ) : undefined
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap
        count={`${total} programs`}
        page={page}
        pages={pages}
        total={total}
        onPage={setPage}
        filter={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search programs..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-slate-300"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Record ID</Th>
              <Th>Program Name</Th>
              <Th>Program Lead</Th>
              <Th>Active Projects</Th>
              <Th>Total Donations</Th>
              <Th>Status</Th>
              <Th>Visibility</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {programs.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{recordLabel(p)}</Td>
                <Td className="!py-4">
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="mt-0.5 max-w-xs text-xs text-slate-400 line-clamp-1">{p.description}</p>
                </Td>
                <Td>{p.lead}</Td>
                <Td>
                  {p.activeProjects} / {p.totalProjects}
                </Td>
                <Td className="font-medium">{formatRupiah(p.totalDonations)}</Td>
                <Td>
                  <span className="badge-green">
                    <StatusDot color="bg-emerald-500" /> {p.status}
                  </span>
                </Td>
                <Td>
                  {p.visibility === "Partner" ? (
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
                  {canWritePrograms ? (
                    <RowActions onEdit={() => startEdit(p)} onDelete={() => void remove(p.id, "Remove this program?")} />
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
        title={editing ? "Edit Program" : "Add Program"}
        description={editing ? "Update this ministry program area." : "Create a new ministry program area."}
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Add Program"}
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
        <Field label="Program name">
          <input
            className="input-field"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Description">
          <textarea
            className="input-field min-h-[80px]"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <Field label="Program lead">
          <input
            className="input-field"
            required
            value={form.lead}
            onChange={(e) => setForm({ ...form, lead: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Active</option>
              <option>Inactive</option>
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

import { useEffect, useState } from "react";
import { Plus, Eye, EyeOff, Search } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import { api, formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";

interface Expense {
  id: string;
  project: string;
  category: string;
  amount: number;
  date: string;
  vendor: string;
  invoice: string;
  status: string;
  visibility: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const empty = {
  project: "",
  category: "Construction",
  amount: "",
  vendor: "",
  invoice: "",
  status: "Submitted",
  visibility: "Internal",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function ExpensesPage() {
  const { items: expenses, draft, setDraft, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Expense>("/expenses", "expenses");
  const [projects, setProjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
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

  function startEdit(e: Expense) {
    setEditing(e);
    setForm({
      project: e.project,
      category: e.category,
      amount: String(e.amount),
      vendor: e.vendor,
      invoice: e.invoice || "",
      status: e.status,
      visibility: e.visibility,
      recordYear: String(e.recordYear || thisYear()),
      timeline: e.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  function payload() {
    return { ...form, amount: Number(form.amount) };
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
        label="Expenses"
        title="Project Expenses"
        description="The ID follows the timeline year, for example EXP-2023-004 for an old invoice and EXP-2027-001 for a future project. Edits keep that ID and move to the next version. The vendor invoice number stays in its own column."
        action={
          <button className="btn-dark" onClick={startCreate}>
            <Plus className="h-4 w-4" /> Record Expense
          </button>
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap
        count={`${total} records`}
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
              placeholder="Search vendor, project..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>ID</Th>
              <Th>Project</Th>
              <Th>Category</Th>
              <Th>Amount</Th>
              <Th>Date</Th>
              <Th>Vendor</Th>
              <Th>Invoice</Th>
              <Th>Status</Th>
              <Th>Visibility</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{recordLabel(e)}</Td>
                <Td>{e.project}</Td>
                <Td>
                  <span className="badge-gray">{e.category}</span>
                </Td>
                <Td className="font-semibold">{formatRupiah(e.amount)}</Td>
                <Td>{e.date}</Td>
                <Td>{e.vendor}</Td>
                <Td className="font-mono text-xs">{e.invoice}</Td>
                <Td>
                  <span className={e.status === "Approved" ? "badge-green" : "badge-blue"}>
                    <StatusDot color={e.status === "Approved" ? "bg-emerald-500" : "bg-blue-500"} /> {e.status}
                  </span>
                </Td>
                <Td>
                  {e.visibility === "Partner" ? (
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
                  <RowActions onEdit={() => startEdit(e)} onDelete={() => void remove(e.id, "Remove this expense?")}>
                    {e.status !== "Approved" && (
                      <ActionLink label="Approve" onClick={() => void update(e.id, { status: "Approved" })} />
                    )}
                  </RowActions>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>

      <FormModal
        open={open}
        title={editing ? "Edit Expense" : "Record Expense"}
        description="Approved expenses update project funds used."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Save Expense"}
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
        <Field label="Project">
          <input
            className="input-field"
            list="project-list"
            required
            value={form.project}
            onChange={(e) => setForm({ ...form, project: e.target.value })}
          />
          <datalist id="project-list">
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
              <option>Construction</option>
              <option>Materials</option>
              <option>Food Supplies</option>
              <option>Education</option>
              <option>Events</option>
              <option>Travel</option>
              <option>Other</option>
            </select>
          </Field>
          <Field label="Amount (Rp)">
            <input
              className="input-field"
              type="number"
              min={1}
              required
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Vendor">
          <input
            className="input-field"
            required
            value={form.vendor}
            onChange={(e) => setForm({ ...form, vendor: e.target.value })}
          />
        </Field>
        <Field label="Invoice number">
          <input
            className="input-field"
            value={form.invoice}
            onChange={(e) => setForm({ ...form, invoice: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Submitted</option>
              <option>Approved</option>
            </select>
          </Field>
          <Field label="Visibility">
            <select
              className="input-field"
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
            >
              <option>Internal</option>
              <option>Partner</option>
            </select>
          </Field>
        </div>
      </FormModal>
    </div>
  );
}

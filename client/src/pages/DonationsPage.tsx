import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import { api, formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";

interface Donation {
  id: string;
  partner: string;
  program: string;
  programSub: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
  status: string;
  receipt: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const statusBadge: Record<string, string> = {
  Verified: "badge-green",
  Received: "badge-blue",
  Pending: "badge-orange",
};

const empty = {
  partner: "",
  program: "",
  programSub: "",
  amount: "",
  method: "Bank Transfer",
  reference: "",
  status: "Pending",
  receipt: "—",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function DonationsPage() {
  const { canWriteFinance } = useAuth();
  const { items: donations, draft, setDraft, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Donation>("/donations", "donations");
  const [partners, setPartners] = useState<string[]>([]);
  const [programs, setPrograms] = useState<string[]>([]);
  const [projects, setProjects] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Donation | null>(null);
  const [form, setForm] = useState(empty);

  useEffect(() => {
    api<{ partners: Array<{ name: string }> }>("/partners").then((d) =>
      setPartners(d.partners.map((p) => p.name))
    );
    api<{ programs: Array<{ name: string }> }>("/programs").then((d) =>
      setPrograms(d.programs.map((p) => p.name))
    );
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

  function startEdit(d: Donation) {
    setEditing(d);
    setForm({
      partner: d.partner,
      program: d.program,
      programSub: d.programSub || "",
      amount: String(d.amount),
      method: d.method,
      reference: d.reference || "",
      status: d.status,
      receipt: d.receipt,
      recordYear: String(d.recordYear || thisYear()),
      timeline: d.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  function payload() {
    return {
      partner: form.partner,
      program: form.program,
      programSub: form.programSub || form.program,
      amount: Number(form.amount),
      method: form.method,
      reference: form.reference,
      status: form.status,
      receipt: form.status === "Verified" ? "Issued" : form.receipt,
      recordYear: Number(form.recordYear),
      timeline: form.timeline,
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
        label="Donations"
        title="Donations Ledger"
        description="The ID is assigned from the timeline year, for example DON-2024-001 for imported history and DON-2026-001 for this year. A later edit becomes v2 and keeps the same ID. The bank reference stays separate."
        action={
          canWriteFinance ? (
          <button className="btn-dark" onClick={startCreate}>
            <Plus className="h-4 w-4" /> Record Donation
          </button>
          ) : undefined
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
              placeholder="Search by partner, reference..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>ID</Th>
              <Th>Partner</Th>
              <Th>Program / Project</Th>
              <Th>Amount</Th>
              <Th>Date</Th>
              <Th>Method</Th>
              <Th>Reference</Th>
              <Th>Status</Th>
              <Th>Receipt</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {donations.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">
                  {recordLabel(d)}
                  {d.timeline && d.timeline !== "Current" ? (
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-brown-muted">{d.timeline}</p>
                  ) : null}
                </Td>
                <Td className="font-medium">{d.partner}</Td>
                <Td>
                  <p>{d.program}</p>
                  <p className="text-xs text-slate-400">{d.programSub}</p>
                </Td>
                <Td className="font-semibold">{formatRupiah(d.amount)}</Td>
                <Td>{d.date}</Td>
                <Td>{d.method}</Td>
                <Td className="font-mono text-xs">{d.reference}</Td>
                <Td>
                  <span className={statusBadge[d.status]}>
                    <StatusDot
                      color={
                        d.status === "Verified"
                          ? "bg-emerald-500"
                          : d.status === "Received"
                            ? "bg-blue-500"
                            : "bg-orange-500"
                      }
                    />{" "}
                    {d.status}
                  </span>
                </Td>
                <Td>
                  {d.receipt === "Issued" ? <span className="badge-green">Issued</span> : "—"}
                </Td>
                <Td>
                  {canWriteFinance ? (
                  <RowActions onEdit={() => startEdit(d)} onDelete={() => void remove(d.id, "Remove this donation record?")}>
                    {d.status !== "Verified" && (
                      <ActionLink
                        label="Verify"
                        onClick={() => void update(d.id, { status: "Verified", receipt: "Issued" })}
                      />
                    )}
                    {d.status === "Pending" && (
                      <ActionLink label="Received" onClick={() => void update(d.id, { status: "Received" })} />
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
        title={editing ? "Edit Donation" : "Record Donation"}
        description="Allocate to a project title so received funds appear on that project card."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Save Donation"}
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
        <Field label="Partner">
          <input
            className="input-field"
            list="partner-list"
            required
            value={form.partner}
            onChange={(e) => setForm({ ...form, partner: e.target.value })}
          />
          <datalist id="partner-list">
            {partners.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <Field label="Project / allocation">
          <input
            className="input-field"
            list="project-alloc"
            required
            value={form.program}
            onChange={(e) => setForm({ ...form, program: e.target.value })}
          />
          <datalist id="project-alloc">
            {projects.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <Field label="Program">
          <input
            className="input-field"
            list="program-list"
            value={form.programSub}
            onChange={(e) => setForm({ ...form, programSub: e.target.value })}
          />
          <datalist id="program-list">
            {programs.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </Field>
        <div className="grid grid-cols-2 gap-3">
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
          <Field label="Method">
            <select
              className="input-field"
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
              <option>Bank Transfer</option>
              <option>Wire Transfer</option>
              <option>Auto-Debit</option>
              <option>Cash</option>
            </select>
          </Field>
        </div>
        <Field label="Reference">
          <input
            className="input-field"
            placeholder="Bank ref / transfer ID"
            value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })}
          />
        </Field>
        <Field label="Status">
          <select
            className="input-field"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option>Pending</option>
            <option>Received</option>
            <option>Verified</option>
          </select>
        </Field>
      </FormModal>
    </div>
  );
}

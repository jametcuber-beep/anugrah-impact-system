import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import PrintPanel from "../components/ui/PrintPanel";
import { api, downloadFile, formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";

interface Receipt {
  id: string;
  partner: string;
  amount: number;
  donationDate: string;
  project: string;
  status: string;
  generated: string;
  donationCode?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

interface Org {
  name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  receiptFooter?: string;
}

const empty = {
  partner: "",
  amount: "",
  donationDate: "",
  project: "",
  status: "Generated",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function ReceiptsPage() {
  const { canWriteFinance } = useAuth();
  const { items: receipts, draft, setDraft, create, update, remove, saving, error, setError, load, page, setPage, pages, total } =
    useResource<Receipt>("/receipts", "receipts");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Receipt | null>(null);
  const [form, setForm] = useState(empty);
  const [printing, setPrinting] = useState<Receipt | null>(null);
  const [org, setOrg] = useState<Org | null>(null);

  useEffect(() => {
    api<Org>("/settings/organization").then(setOrg);
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(r: Receipt) {
    setEditing(r);
    setForm({
      partner: r.partner,
      amount: String(r.amount),
      donationDate: r.donationDate,
      project: r.project,
      status: r.status,
      recordYear: String(r.recordYear || thisYear()),
      timeline: r.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const payload = {
      partner: form.partner,
      amount: Number(form.amount),
      donationDate: form.donationDate,
      project: form.project,
      status: form.status,
      recordYear: Number(form.recordYear),
      timeline: form.timeline,
    };
    const ok = editing ? await update(editing.id, payload) : await create(payload);
    if (ok) {
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  return (
    <div>
      <PageHeader
        label="Receipts"
        title="Donation Receipts"
        description="Receipt numbers follow the gift year, such as RCP-2024-002. Download the PDF or email it. A later change keeps the number and adds a version."
        action={
          canWriteFinance ? (
            <button className="btn-dark" onClick={startCreate}>
              <Plus className="h-4 w-4" /> Issue Receipt
            </button>
          ) : undefined
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap
        count={`${total} receipts`}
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
              placeholder="Search by number or partner..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Number</Th>
              <Th>Partner</Th>
              <Th>Amount</Th>
              <Th>Donation Date</Th>
              <Th>Project</Th>
              <Th>Status</Th>
              <Th>Generated</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {receipts.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs font-medium">{recordLabel(r)}</Td>
                <Td>{r.partner}</Td>
                <Td className="font-semibold">{formatRupiah(r.amount)}</Td>
                <Td>{r.donationDate}</Td>
                <Td>{r.project}</Td>
                <Td>
                  <span className={r.status === "Sent" ? "badge-green" : "badge-blue"}>
                    <StatusDot color={r.status === "Sent" ? "bg-emerald-500" : "bg-blue-500"} /> {r.status}
                  </span>
                </Td>
                <Td>{r.generated}</Td>
                <Td>
                  <RowActions
                    onEdit={canWriteFinance ? () => startEdit(r) : undefined}
                    onDelete={canWriteFinance ? () => void remove(r.id, "Remove this receipt?") : undefined}
                  >
                    <ActionLink label="PDF" onClick={() => void downloadFile(`/receipts/${r.id}/pdf`, `${r.id}.pdf`).catch((e) => alert((e as Error).message))} />
                    <ActionLink label="Print" onClick={() => setPrinting(r)} />
                    {canWriteFinance && (
                      <ActionLink
                        label="Email"
                        onClick={() =>
                          void api(`/receipts/${r.id}/email`, { method: "POST", body: JSON.stringify({}) })
                            .then(() => load())
                            .catch((e) => alert((e as Error).message))
                        }
                      />
                    )}
                    {canWriteFinance && r.status !== "Sent" && (
                      <ActionLink label="Mark sent" onClick={() => void update(r.id, { status: "Sent" })} />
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
        title={editing ? "Edit Receipt" : "Issue Receipt"}
        description="Create a numbered receipt. Verified donations also generate these automatically."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Issue Receipt"}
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
            required
            value={form.partner}
            onChange={(e) => setForm({ ...form, partner: e.target.value })}
          />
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
        <Field label="Donation date">
          <input
            className="input-field"
            required
            placeholder="e.g. 22 Aug 2026"
            value={form.donationDate}
            onChange={(e) => setForm({ ...form, donationDate: e.target.value })}
          />
        </Field>
        <Field label="Project">
          <input
            className="input-field"
            required
            value={form.project}
            onChange={(e) => setForm({ ...form, project: e.target.value })}
          />
        </Field>
        <Field label="Status">
          <select
            className="input-field"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option>Generated</option>
            <option>Sent</option>
          </select>
        </Field>
      </FormModal>

      <PrintPanel open={Boolean(printing)} title="Donation receipt" onClose={() => setPrinting(null)}>
        {printing && (
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brown-muted">
              {org?.name || "Anugrah Ministries"}
            </p>
            <h3 className="mt-2 text-2xl font-bold">Donation Receipt</h3>
            <p className="mt-1 font-mono text-sm">{printing.id}</p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-brown-muted">Received from</p>
                <p className="font-semibold">{printing.partner}</p>
              </div>
              <div>
                <p className="text-brown-muted">Amount</p>
                <p className="font-semibold">{formatRupiah(printing.amount)}</p>
              </div>
              <div>
                <p className="text-brown-muted">Donation date</p>
                <p>{printing.donationDate}</p>
              </div>
              <div>
                <p className="text-brown-muted">Allocated to</p>
                <p>{printing.project}</p>
              </div>
            </div>
            {printing.donationCode && (
              <p className="mt-4 text-sm text-brown-muted">Ledger reference {printing.donationCode}</p>
            )}
            <p className="mt-8 text-sm leading-relaxed text-brown-muted">
              {org?.receiptFooter || "Thank you for partnering with Anugrah Ministries."}
            </p>
            <p className="mt-6 text-xs text-brown-muted">
              {org?.address}
              {org?.email ? ` · ${org.email}` : ""}
              {org?.phone ? ` · ${org.phone}` : ""}
            </p>
          </div>
        )}
      </PrintPanel>
    </div>
  );
}

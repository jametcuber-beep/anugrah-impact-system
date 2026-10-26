import { useEffect, useState } from "react";
import { Plus, Eye } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import PrintPanel from "../components/ui/PrintPanel";
import { api, formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";
import { useAuth } from "../lib/AuthContext";

interface Report {
  id: string;
  title: string;
  type: string;
  partner: string;
  project: string;
  period: string;
  visibility: string;
  status: string;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

interface Compiled {
  report: Report;
  organization: { name: string; email?: string; address?: string; reportFooter?: string };
  project: { title: string; location: string; received: number; used: number; target: number; progress: number } | null;
  donations: Array<{ id: string; partner: string; amount: number; status: string; date: string }>;
  expenses: Array<{ id: string; vendor: string; amount: number; status: string; category: string }>;
  updates: Array<{ title: string; date: string; progress: number; status: string }>;
  totals: { donated: number; spent: number; remaining: number };
}

const empty = {
  title: "",
  type: "Monthly Report",
  partner: "",
  project: "",
  period: "",
  visibility: "Partner",
  status: "Draft",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function ReportsPage() {
  const { canWrite } = useAuth();
  const { items: reports, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Report>("/reports", "reports");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Report | null>(null);
  const [form, setForm] = useState(empty);
  const [compiled, setCompiled] = useState<Compiled | null>(null);

  useEffect(() => {
    api<{ defaultVisibility?: string }>("/settings/organization").then((org) => {
      if (org.defaultVisibility) {
        setForm((f) => ({ ...f, visibility: org.defaultVisibility || f.visibility }));
      }
    });
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(r: Report) {
    setEditing(r);
    setForm({
      title: r.title,
      type: r.type,
      partner: r.partner || "",
      project: r.project || "",
      period: r.period,
      visibility: r.visibility,
      status: r.status,
      recordYear: String(r.recordYear || thisYear()),
      timeline: r.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const ok = editing ? await update(editing.id, form) : await create(form);
    if (ok) {
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  async function openCompile(id: string) {
    const data = await api<Compiled>(`/reports/${id}/compile`);
    setCompiled(data);
  }

  return (
    <div>
      <PageHeader
        label="Reports"
        title="Reports & Partner Briefs"
        description="A report for an old period uses that year, such as RPT-2025-001. A plan for next year can be RPT-2027-001. Compiling again keeps the ID and stores a new version."
        action={
          canWrite ? (
            <button className="btn-dark" onClick={startCreate}>
              <Plus className="h-4 w-4" /> New Report
            </button>
          ) : undefined
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap count={`${reports.length} reports`} page={page} pages={pages} total={total} onPage={setPage}>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Record ID</Th>
              <Th>Title</Th>
              <Th>Type</Th>
              <Th>Partner</Th>
              <Th>Project</Th>
              <Th>Period</Th>
              <Th>Visibility</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{recordLabel(r)}</Td>
                <Td className="font-medium">{r.title}</Td>
                <Td>{r.type}</Td>
                <Td>{r.partner}</Td>
                <Td>{r.project}</Td>
                <Td>{r.period}</Td>
                <Td>
                  <span className="badge-yellow">
                    <Eye className="h-3 w-3" /> {r.visibility}
                  </span>
                </Td>
                <Td>
                  <span className={r.status === "Published" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={r.status === "Published" ? "bg-emerald-500" : "bg-slate-400"} /> {r.status}
                  </span>
                </Td>
                <Td>
                  <RowActions
                    onEdit={canWrite ? () => startEdit(r) : undefined}
                    onDelete={canWrite ? () => void remove(r.id, "Remove this report?") : undefined}
                  >
                    <ActionLink label="Open" onClick={() => void openCompile(r.id)} />
                    {canWrite && r.status !== "Published" && (
                      <ActionLink label="Publish" onClick={() => void update(r.id, { status: "Published" })} />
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
        title={editing ? "Edit Report" : "New Report"}
        description="Create a report record. Open it to compile live figures from the ledger."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Create Report"}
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
          <Field label="Type">
            <select
              className="input-field"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option>Monthly Report</option>
              <option>Quarterly Report</option>
              <option>Project Report</option>
              <option>Annual Report</option>
            </select>
          </Field>
          <Field label="Period">
            <input
              className="input-field"
              required
              placeholder="e.g. Aug 2026"
              value={form.period}
              onChange={(e) => setForm({ ...form, period: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Partner">
          <input
            className="input-field"
            value={form.partner}
            onChange={(e) => setForm({ ...form, partner: e.target.value })}
          />
        </Field>
        <Field label="Project">
          <input
            className="input-field"
            value={form.project}
            onChange={(e) => setForm({ ...form, project: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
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
      </FormModal>

      <PrintPanel open={Boolean(compiled)} title="Compiled report" onClose={() => setCompiled(null)}>
        {compiled && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brown-muted">
                {compiled.organization.name}
              </p>
              <h3 className="mt-1 text-2xl font-bold">{compiled.report.title}</h3>
              <p className="text-sm text-brown-muted">
                {compiled.report.type} · {compiled.report.period} · {compiled.report.partner || "Internal"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-brown-muted">Donated</p>
                <p className="text-lg font-bold">{formatRupiah(compiled.totals.donated)}</p>
              </div>
              <div>
                <p className="text-brown-muted">Spent</p>
                <p className="text-lg font-bold">{formatRupiah(compiled.totals.spent)}</p>
              </div>
              <div>
                <p className="text-brown-muted">Remaining</p>
                <p className="text-lg font-bold">{formatRupiah(compiled.totals.remaining)}</p>
              </div>
            </div>
            {compiled.project && (
              <p className="text-sm">
                {compiled.project.title} · {compiled.project.location} · {compiled.project.progress}% complete
              </p>
            )}
            <div>
              <h4 className="font-semibold">Donations</h4>
              <ul className="mt-2 space-y-1 text-sm">
                {compiled.donations.map((d) => (
                  <li key={d.id}>
                    {d.date} · {d.partner} · {formatRupiah(d.amount)} · {d.status}
                  </li>
                ))}
                {compiled.donations.length === 0 && <li className="text-brown-muted">No matching donations.</li>}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Expenses</h4>
              <ul className="mt-2 space-y-1 text-sm">
                {compiled.expenses.map((e) => (
                  <li key={e.id}>
                    {e.id} · {e.vendor} · {e.category} · {formatRupiah(e.amount)} · {e.status}
                  </li>
                ))}
                {compiled.expenses.length === 0 && <li className="text-brown-muted">No matching expenses.</li>}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Updates</h4>
              <ul className="mt-2 space-y-1 text-sm">
                {compiled.updates.map((u) => (
                  <li key={u.title}>
                    {u.date} · {u.title} · {u.progress}% · {u.status}
                  </li>
                ))}
                {compiled.updates.length === 0 && <li className="text-brown-muted">No matching updates.</li>}
              </ul>
            </div>
            {compiled.organization.reportFooter && (
              <p className="border-t border-border-beige pt-4 text-sm text-brown-muted">{compiled.organization.reportFooter}</p>
            )}
          </div>
        )}
      </PrintPanel>
    </div>
  );
}

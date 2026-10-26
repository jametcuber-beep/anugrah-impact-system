import { useState } from "react";
import { Plus, Key, Search } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RecordTimelineFields, { recordLabel, thisYear, type Timeline } from "../components/ui/RecordTimeline";
import RowActions from "../components/ui/RowActions";
import { formatRupiah } from "../lib/api";
import { useResource } from "../lib/useResource";

interface Partner {
  id: string;
  name: string;
  subName: string;
  type: string;
  email: string;
  phone: string;
  country: string;
  donated: number;
  projects: number;
  loginEnabled: boolean;
  status: string;
  code?: string;
  recordYear?: number;
  timeline?: Timeline;
  version?: number;
  revisions?: { version?: number; at?: string; timeline?: string; note?: string }[];
}

const empty = {
  name: "",
  subName: "",
  type: "Foundation",
  email: "",
  phone: "",
  country: "Indonesia",
  loginEnabled: false,
  status: "Active",
  recordYear: String(thisYear()),
  timeline: "Current" as Timeline,
};

export default function PartnersPage() {
  const { items: partners, draft, setDraft, create, update, remove, saving, error, setError, page, setPage, pages, total } =
    useResource<Partner>("/partners", "partners");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form, setForm] = useState(empty);
  const [notice, setNotice] = useState<string | null>(null);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(p: Partner) {
    setEditing(p);
    setForm({
      name: p.name,
      subName: p.subName || "",
      type: p.type,
      email: p.email,
      phone: p.phone || "",
      country: p.country || "Indonesia",
      loginEnabled: Boolean(p.loginEnabled),
      status: p.status,
      recordYear: String(p.recordYear || thisYear()),
      timeline: p.timeline || "Current",
    });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const payload = {
      ...form,
      subName: form.subName || form.name,
    };
    const saved = editing ? await update(editing.id, payload) : await create({ ...payload, donated: 0, projects: 0 });
    if (saved) {
      const portalNotice =
        saved && typeof saved === "object" && "portalNotice" in saved
          ? String((saved as { portalNotice?: string }).portalNotice || "")
          : "";
      setNotice(portalNotice || null);
      setOpen(false);
      setForm(empty);
      setEditing(null);
    }
  }

  return (
    <div>
      <PageHeader
        label="Partners"
        title="Partners & Donors"
        description="Donated totals come from the ledger. The partner ID includes the year they joined, such as PTR-2020-003. Turning on portal access emails an onboarding link to the address on this form."
        action={
          <button className="btn-dark" onClick={startCreate}>
            <Plus className="h-4 w-4" /> Add Partner
          </button>
        }
      />

      {notice && <p className="mb-4 text-sm text-emerald-700">{notice}</p>}
      {!open && <PageError message={error} />}

      <TableWrap
        count={`${total} partners`}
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
              placeholder="Search partners..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Record ID</Th>
              <Th>Partner</Th>
              <Th>Type</Th>
              <Th>Contact</Th>
              <Th>Country</Th>
              <Th>Donated</Th>
              <Th>Projects</Th>
              <Th>Login</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {partners.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{recordLabel(p)}</Td>
                <Td>
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.subName}</p>
                </Td>
                <Td>
                  <span className="badge-gray">{p.type}</span>
                </Td>
                <Td>
                  <p>{p.email}</p>
                  <p className="text-xs text-slate-400">{p.phone}</p>
                </Td>
                <Td>{p.country}</Td>
                <Td className="font-medium">{formatRupiah(p.donated)}</Td>
                <Td>{p.projects}</Td>
                <Td>
                  {p.loginEnabled ? (
                    <span className="flex items-center gap-1 text-xs text-slate-600">
                      <Key className="h-3 w-3" /> Enabled
                    </span>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>
                  <span className={p.status === "Active" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={p.status === "Active" ? "bg-emerald-500" : "bg-slate-400"} /> {p.status}
                  </span>
                </Td>
                <Td>
                  <RowActions onEdit={() => startEdit(p)} onDelete={() => void remove(p.id, "Remove this partner?")} />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>

      <FormModal
        open={open}
        title={editing ? "Edit Partner" : "Add Partner"}
        description="Register a foundation, church, company, or individual donor."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Add Partner"}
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
        <Field label="Name">
          <input
            className="input-field"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Display subtitle">
          <input
            className="input-field"
            placeholder="Optional short label"
            value={form.subName}
            onChange={(e) => setForm({ ...form, subName: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <select
              className="input-field"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option>Foundation</option>
              <option>Church</option>
              <option>Company</option>
              <option>Monthly Partner</option>
              <option>Individual</option>
            </select>
          </Field>
          <Field label="Country">
            <input
              className="input-field"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Email">
          <input
            className="input-field"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <Field label="Phone">
          <input
            className="input-field"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
          <Field label="Partner login">
            <label className="flex h-[42px] items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={form.loginEnabled}
                onChange={(e) => setForm({ ...form, loginEnabled: e.target.checked })}
              />
              Enable portal access
            </label>
            <p className="mt-1 text-xs text-brown-muted">
              Turning this on sends the onboarding email. Turning it off stops their sign-in.
            </p>
          </Field>
        </div>
      </FormModal>
    </div>
  );
}

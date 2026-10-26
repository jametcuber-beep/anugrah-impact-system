import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader, PageError, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import FormModal, { Field } from "../components/ui/FormModal";
import RowActions, { ActionLink } from "../components/ui/RowActions";
import { api } from "../lib/api";
import { useResource } from "../lib/useResource";
import { ROLES } from "../lib/constants";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
  initials: string;
  partnerName?: string;
}

const avatarColors = ["bg-slate-800", "bg-blue-600", "bg-emerald-600", "bg-purple-600"];

const empty = {
  name: "",
  email: "",
  role: "Admin Staff",
  status: "Invited",
  partnerName: "",
};

function initialsFor(name: string) {
  return (
    name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "NA"
  );
}

export default function UsersPage() {
  const { items: users, update, remove, saving, error, setError, load, page, setPage, pages, total } = useResource<User>(
    "/users",
    "users"
  );
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState(empty);
  const [partnerNames, setPartnerNames] = useState<string[]>([]);

  useEffect(() => {
    api<{ partners: Array<{ name: string }> }>("/partners?limit=100")
      .then((d) => setPartnerNames(d.partners.map((p) => p.name).filter(Boolean)))
      .catch(() => setPartnerNames([]));
  }, []);

  function startCreate() {
    setEditing(null);
    setForm(empty);
    setError(null);
    setOpen(true);
  }

  function startEdit(u: User) {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, status: u.status, partnerName: u.partnerName || "" });
    setError(null);
    setOpen(true);
  }

  async function save() {
    const payload: Record<string, unknown> = {
      name: form.name,
      email: form.email,
      role: form.role,
      initials: initialsFor(form.name),
      partnerName: form.role === "Partner" ? form.partnerName : "",
    };
    if (editing) {
      payload.status = form.status;
      const ok = await update(editing.id, payload);
      if (!ok) return;
    } else {
      try {
        const created = await api<{ emailWarning?: string }>("/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        load();
        if (created.emailWarning) setError(created.emailWarning);
      } catch (err) {
        setError((err as Error).message);
        return;
      }
    }
    setOpen(false);
    setForm(empty);
    setEditing(null);
  }

  async function resend(id: string) {
    setError(null);
    try {
      await api(`/users/${id}/resend-invite`, { method: "POST" });
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <PageHeader
        label="Users"
        title="Team & Access"
        description="Invite people by email. They choose their own password and upload the document their role requires. Super Admin sees every page. Admin Staff runs the ledger without Team or Settings. Programs Staff manages programs, projects, updates, and media. Finance Staff manages donations, partners, expenses, and receipts. Partner is a read-only portal for one organization."
        action={
          <button className="btn-dark" onClick={startCreate}>
            <Plus className="h-4 w-4" /> Add User
          </button>
        }
      />

      {!open && <PageError message={error} />}

      <TableWrap page={page} pages={pages} total={total} onPage={setPage}>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Name</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Last Login</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u, i) => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <Td>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColors[i % avatarColors.length]}`}
                    >
                      {u.initials}
                    </div>
                    <span className="font-medium">{u.name}</span>
                  </div>
                </Td>
                <Td>{u.email}</Td>
                <Td>
                  <span className="badge-gray">{u.role}</span>
                  {u.role === "Partner" && u.partnerName && (
                    <p className="mt-1 text-xs text-slate-400">{u.partnerName}</p>
                  )}
                </Td>
                <Td>
                  <span className={u.status === "Active" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={u.status === "Active" ? "bg-emerald-500" : "bg-slate-400"} /> {u.status}
                  </span>
                </Td>
                <Td>{u.lastLogin}</Td>
                <Td>
                  <RowActions onEdit={() => startEdit(u)} onDelete={() => void remove(u.id, "Remove this team member?")}>
                    {u.status === "Invited" && <ActionLink label="Resend" onClick={() => void resend(u.id)} />}
                  </RowActions>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>

      <FormModal
        open={open}
        title={editing ? "Edit Team Member" : "Add Team Member"}
        description="We email an onboarding link. They set the password and upload the document for their role. You do not choose their password."
        onClose={() => setOpen(false)}
        onSubmit={save}
        submitting={saving}
        submitLabel={editing ? "Save Changes" : "Add User"}
      >
        {error && <p className="text-sm text-brand-red">{error}</p>}
        <Field label="Full name">
          <input
            className="input-field"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Email">
          <input
            className="input-field"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Role">
            <select
              className="input-field"
              value={form.role}
              onChange={(e) =>
                setForm({
                  ...form,
                  role: e.target.value,
                  partnerName: e.target.value === "Partner" ? form.partnerName : "",
                })
              }
            >
              {ROLES.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
          </Field>
          {editing && (
            <Field label="Status">
              <select
                className="input-field"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Active</option>
                <option>Inactive</option>
                <option>Invited</option>
              </select>
            </Field>
          )}
        </div>
        {form.role === "Partner" && (
          <Field label="Partner organization">
            <select
              className="input-field"
              required
              value={form.partnerName}
              onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
            >
              <option value="">Select from Partners register</option>
              {partnerNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              {form.partnerName && !partnerNames.includes(form.partnerName) && (
                <option value={form.partnerName}>{form.partnerName} (not on register)</option>
              )}
            </select>
          </Field>
        )}
      </FormModal>
    </div>
  );
}

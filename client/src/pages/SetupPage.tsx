import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { LOGO_PATH } from "../lib/constants";
import type { AuthUser } from "../lib/api";

export default function SetupPage() {
  const { user, loading, establish } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    organizationName: "",
    phone: "",
    address: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const session = await api<{ user: AuthUser; token: string }>("/auth/setup", {
        method: "POST",
        body: JSON.stringify(form),
      });
      establish(session.user, session.token);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  function set(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-lg rounded-card-lg border border-border-beige/60 bg-cream-soft p-8 shadow-warm-lg">
        <img src={LOGO_PATH} alt="Anugrah" className="mx-auto h-16 object-contain" />
        <h1 className="mt-6 text-center text-2xl font-bold text-charcoal">Set up Anugrah Impact</h1>
        <p className="mt-2 text-center text-sm text-brown-muted">
          Create the Super Admin account and the organization profile. Later teammates receive an email and choose their own password.
        </p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {error && <p className="text-sm text-brand-red">{error}</p>}
          <label className="block text-sm font-medium text-charcoal">
            Your name
            <input className="input-field mt-1.5" required value={form.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Email
            <input className="input-field mt-1.5" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Password
            <input className="input-field mt-1.5" type="password" minLength={8} required value={form.password} onChange={(e) => set("password", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Organization name
            <input className="input-field mt-1.5" required value={form.organizationName} onChange={(e) => set("organizationName", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Phone
            <input className="input-field mt-1.5" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Address
            <textarea className="input-field mt-1.5 min-h-[80px]" value={form.address} onChange={(e) => set("address", e.target.value)} />
          </label>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Creating account…" : "Create Super Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}

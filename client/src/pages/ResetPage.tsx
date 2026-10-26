import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, type AuthUser } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { LOGO_PATH } from "../lib/constants";

export default function ResetPage() {
  const { establish } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const session = await api<{ user: AuthUser; token: string }>("/auth/reset", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      establish(session.user, session.token);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md rounded-card-lg border border-border-beige/60 bg-cream-soft p-8 shadow-warm-lg">
        <img src={LOGO_PATH} alt="Anugrah" className="mx-auto h-16 object-contain" />
        <h1 className="mt-6 text-center text-2xl font-bold text-charcoal">Choose a new password</h1>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {error && <p className="text-sm text-brand-red">{error}</p>}
          {!token && <p className="text-sm text-brand-red">This reset link is missing a token.</p>}
          <label className="block text-sm font-medium text-charcoal">
            New password
            <input className="input-field mt-1.5" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" className="btn-primary w-full" disabled={submitting || !token}>
            {submitting ? "Saving…" : "Save password"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link to="/login" className="text-brand-orange hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

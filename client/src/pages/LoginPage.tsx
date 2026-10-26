import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { LOGO_PATH } from "../lib/constants";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/";
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api<{ needsSetup: boolean }>("/auth/setup-status")
      .then((d) => setNeedsSetup(d.needsSetup))
      .catch(() => setNeedsSetup(false));
  }, []);

  if (!loading && user) return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "forgot") {
        const result = await api<{ message: string }>("/auth/forgot", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
        setNotice(result.message);
      } else {
        await login(email, password);
      }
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
        <h1 className="mt-6 text-center text-2xl font-bold text-charcoal">
          {mode === "forgot" ? "Reset password" : "Sign in"}
        </h1>
        <p className="mt-1 text-center text-sm text-brown-muted">Anugrah Impact System</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {error && <p className="text-sm text-brand-red">{error}</p>}
          {notice && <p className="text-sm text-emerald-700">{notice}</p>}
          <label className="block text-sm font-medium text-charcoal">
            Email
            <input
              className="input-field mt-1.5"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          {mode === "login" && (
            <label className="block text-sm font-medium text-charcoal">
              Password
              <input
                className="input-field mt-1.5"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Please wait…" : mode === "forgot" ? "Send reset link" : "Sign in"}
          </button>
        </form>
        <div className="mt-6 space-y-2 text-center text-sm">
          {mode === "login" ? (
            <button type="button" className="text-brand-orange hover:underline" onClick={() => setMode("forgot")}>
              Forgot password
            </button>
          ) : (
            <button type="button" className="text-brand-orange hover:underline" onClick={() => setMode("login")}>
              Back to sign in
            </button>
          )}
          {needsSetup && (
            <p>
              <Link to="/setup" className="font-semibold text-brand-red hover:underline">
                Create the Super Admin account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

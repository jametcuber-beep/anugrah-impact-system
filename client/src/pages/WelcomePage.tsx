import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, readFileAsDataUrl, type AuthUser } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { LOGO_PATH } from "../lib/constants";

interface InvitePreview {
  name: string;
  email: string;
  role: string;
  partnerName: string;
  documentRequired: boolean;
  documentLabel: string;
  documentHint: string;
}

export default function WelcomePage() {
  const { establish } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [documentDataUrl, setDocumentDataUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("This onboarding link is missing a token.");
      return;
    }
    api<InvitePreview>(`/auth/invite?token=${encodeURIComponent(token)}`)
      .then(setPreview)
      .catch((err) => setError((err as Error).message));
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const session = await api<{ user: AuthUser; token: string }>("/auth/invite", {
        method: "POST",
        body: JSON.stringify({ token, password, phone, documentDataUrl, documentName }),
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
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
      <div className="w-full max-w-lg rounded-card-lg border border-border-beige/60 bg-cream-soft p-8 shadow-warm-lg">
        <img src={LOGO_PATH} alt="Anugrah" className="mx-auto h-16 object-contain" />
        <h1 className="mt-6 text-center text-2xl font-bold text-charcoal">Welcome aboard</h1>
        {preview && (
          <p className="mt-2 text-center text-sm text-brown-muted">
            {preview.name} · {preview.email} · {preview.role}
            {preview.partnerName ? ` · ${preview.partnerName}` : ""}
          </p>
        )}
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {error && <p className="text-sm text-brand-red">{error}</p>}
          <label className="block text-sm font-medium text-charcoal">
            Choose a password
            <input className="input-field mt-1.5" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="block text-sm font-medium text-charcoal">
            Phone
            <input className="input-field mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          {preview && (
            <label className="block text-sm font-medium text-charcoal">
              {preview.documentLabel}
              {preview.documentRequired ? "" : " (optional)"}
              <p className="mt-1 text-xs font-normal text-brown-muted">{preview.documentHint}</p>
              <input
                className="input-field mt-1.5"
                type="file"
                accept="image/*,.pdf"
                required={preview.documentRequired}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setDocumentName(file.name);
                  void readFileAsDataUrl(file).then(setDocumentDataUrl);
                }}
              />
            </label>
          )}
          <button type="submit" className="btn-primary w-full" disabled={submitting || !preview}>
            {submitting ? "Saving…" : "Finish onboarding"}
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

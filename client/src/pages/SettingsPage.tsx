import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { api, readFileAsDataUrl } from "../lib/api";
import { LOGO_PATH } from "../lib/constants";
import { useShell } from "../lib/ShellContext";

interface OrgSettings {
  name: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  logoUrl?: string;
  receiptFooter?: string;
  reportFooter?: string;
  defaultVisibility?: string;
  dashboardShowExpenses?: boolean;
}

const tabs = ["Organization", "Dashboard", "Receipts", "Reports", "Visibility"] as const;

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Organization");
  const [org, setOrg] = useState<OrgSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const { setLogoUrl } = useShell();

  useEffect(() => {
    api<OrgSettings>("/settings/organization").then(setOrg);
  }, []);

  async function saveProfile() {
    if (!org) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await api<OrgSettings>("/settings/organization", {
        method: "PUT",
        body: JSON.stringify(org),
      });
      setOrg(updated);
      setLogoUrl(updated.logoUrl || LOGO_PATH);
      setMessage("Saved.");
    } finally {
      setSaving(false);
    }
  }

  async function resetDemo() {
    if (!confirm("Clear all records and restore the starter sample dataset?")) return;
    setResetting(true);
    try {
      await api("/settings/reset-demo", { method: "POST" });
      const refreshed = await api<OrgSettings>("/settings/organization");
      setOrg(refreshed);
      setMessage("Sample data restored. Totals were recalculated from the ledger.");
    } finally {
      setResetting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Organization Settings"
        description="Ministry profile, dashboard preferences, and document defaults."
        action={
          <button className="btn-ghost !px-4 !py-2" onClick={resetDemo} disabled={resetting}>
            <RefreshCw className={`h-4 w-4 ${resetting ? "animate-spin" : ""}`} />{" "}
            {resetting ? "Resetting…" : "Reset Sample Data"}
          </button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-1 rounded-2xl border border-border-beige/60 bg-cream-beige/50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              activeTab === tab ? "bg-cream-soft text-charcoal shadow-warm" : "text-brown-muted hover:text-charcoal"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {message && <p className="mb-4 text-sm text-emerald-700">{message}</p>}

      {activeTab === "Organization" && org && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-charcoal">Organization Profile</h3>
          <p className="text-sm text-brown-muted">Public identity shown on receipts and reports.</p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {([
              ["Organization Name", "name"],
              ["Website", "website"],
              ["Email", "email"],
              ["Phone", "phone"],
            ] as const).map(([label, key]) => (
              <div key={key}>
                <label className="mb-1.5 block text-sm font-medium text-charcoal">{label}</label>
                <input
                  className="input-field"
                  value={org[key]}
                  onChange={(e) => setOrg({ ...org, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Address</label>
            <textarea
              className="input-field min-h-[80px] resize-y"
              value={org.address}
              onChange={(e) => setOrg({ ...org, address: e.target.value })}
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-charcoal">Logo</label>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-28 items-center justify-center rounded-xl border border-border-beige/60 bg-charcoal p-2">
                <img src={org.logoUrl || LOGO_PATH} alt="Anugrah Ministries" className="h-full w-full object-contain" />
              </div>
              <label className="flex flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-border-beige py-8 text-sm text-brown-muted transition hover:border-brand-orange hover:bg-cream-hover">
                Upload logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    void readFileAsDataUrl(file).then((logoUrl) => setOrg({ ...org, logoUrl }));
                  }}
                />
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Profile"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "Dashboard" && org && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-charcoal">Dashboard</h3>
          <p className="text-sm text-brown-muted">Choose which series appear on the overview cashflow chart.</p>
          <label className="mt-6 flex items-center gap-3 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={org.dashboardShowExpenses !== false}
              onChange={(e) => setOrg({ ...org, dashboardShowExpenses: e.target.checked })}
            />
            Show approved expenses next to donations
          </label>
          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Dashboard"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "Receipts" && org && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-charcoal">Receipts</h3>
          <p className="text-sm text-brown-muted">This note prints at the bottom of every donation receipt.</p>
          <textarea
            className="input-field mt-6 min-h-[120px]"
            value={org.receiptFooter || ""}
            onChange={(e) => setOrg({ ...org, receiptFooter: e.target.value })}
          />
          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Receipts"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "Reports" && org && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-charcoal">Reports</h3>
          <p className="text-sm text-brown-muted">This note prints at the bottom of compiled reports.</p>
          <textarea
            className="input-field mt-6 min-h-[120px]"
            value={org.reportFooter || ""}
            onChange={(e) => setOrg({ ...org, reportFooter: e.target.value })}
          />
          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Reports"}
            </button>
          </div>
        </div>
      )}

      {activeTab === "Visibility" && org && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-charcoal">Visibility</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brown-muted">
            Partner-visible records appear in the partner portal. Internal records stay on the staff dashboard.
            New reports use the default below. Expense, update, and media rows keep the visibility you set on each form.
          </p>
          <select
            className="input-field mt-6 max-w-xs"
            value={org.defaultVisibility || "Partner"}
            onChange={(e) => setOrg({ ...org, defaultVisibility: e.target.value })}
          >
            <option>Partner</option>
            <option>Internal</option>
          </select>
          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Visibility"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

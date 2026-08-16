import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { api } from "../lib/api";
import { LOGO_PATH } from "../lib/constants";

interface OrgSettings {
  name: string;
  website: string;
  email: string;
  phone: string;
  address: string;
}

const tabs = ["Organization", "Dashboard", "Receipts", "Reports", "Visibility"] as const;

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Organization");
  const [org, setOrg] = useState<OrgSettings | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<OrgSettings>("/settings/organization").then(setOrg);
  }, []);

  async function saveProfile() {
    if (!org) return;
    setSaving(true);
    try {
      const updated = await api<OrgSettings>("/settings/organization", {
        method: "PUT",
        body: JSON.stringify(org),
      });
      setOrg(updated);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Organization Settings"
        description="Ministry profile, dashboard preferences, and document defaults."
        action={
          <button className="btn-ghost !px-4 !py-2">
            <RefreshCw className="h-4 w-4" /> Reset Demo Data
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
                <img src={LOGO_PATH} alt="Anugrah Ministries" className="h-full w-full object-contain" />
              </div>
              <div className="flex flex-1 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-border-beige py-8 text-sm text-brown-muted transition hover:border-brand-orange hover:bg-cream-hover">
                Click to upload logo
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button onClick={saveProfile} disabled={saving} className="btn-primary">
              {saving ? "Saving…" : "Save Profile"}
            </button>
          </div>
        </div>
      )}

      {activeTab !== "Organization" && (
        <div className="card p-12 text-center text-brown-muted">
          <p className="text-lg font-semibold text-charcoal">{activeTab} settings</p>
          <p className="mt-2 text-sm">Coming soon — connect MongoDB to persist settings.</p>
        </div>
      )}
    </div>
  );
}

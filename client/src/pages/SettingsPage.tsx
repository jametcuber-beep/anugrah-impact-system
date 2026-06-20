import { useEffect, useState } from "react";
import { RefreshCw, Leaf } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { api } from "../lib/api";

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
        title="Workspace Settings"
        description="Organization profile, dashboard preferences and document defaults."
        action={
          <button className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <RefreshCw className="h-4 w-4" /> Reset Demo Data
          </button>
        }
      />

      <div className="mb-6 flex gap-1 rounded-xl border border-slate-200 bg-slate-100/50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === tab ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Organization" && org && (
        <div className="card p-6">
          <h3 className="font-serif text-xl font-bold">Organization Profile</h3>
          <p className="text-sm text-slate-400">Public identity shown on receipts and reports.</p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {([
              ["Organization Name", "name"],
              ["Website", "website"],
              ["Email", "email"],
              ["Phone", "phone"],
            ] as const).map(([label, key]) => (
              <div key={key}>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
                <input
                  className="input-field"
                  value={org[key]}
                  onChange={(e) => setOrg({ ...org, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Address</label>
            <textarea
              className="input-field min-h-[80px] resize-y"
              value={org.address}
              onChange={(e) => setOrg({ ...org, address: e.target.value })}
            />
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Logo (mock upload)</label>
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                <Leaf className="h-8 w-8 text-gold" />
              </div>
              <div className="flex flex-1 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-200 py-8 text-sm text-slate-400 hover:border-slate-300 hover:bg-slate-50">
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
        <div className="card p-12 text-center text-slate-400">
          <p className="font-serif text-lg text-slate-600">{activeTab} settings</p>
          <p className="mt-2 text-sm">Coming soon — connect MongoDB to persist settings.</p>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { checkHealth } from "../../lib/api";

export default function ServerBanner() {
  const [online, setOnline] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    checkHealth().then((h) => setOnline(h.status === "ok"));
  }, []);

  async function wakeServers() {
    setChecking(true);
    const h = await checkHealth();
    setOnline(h.status === "ok");
    setChecking(false);
  }

  if (online === null) return null;
  if (online) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl bg-slate-900 px-5 py-3 text-sm text-white shadow-2xl">
      <span>Frontend preview only. Start the API server to enable backend functionality.</span>
      <button
        onClick={wakeServers}
        disabled={checking}
        className="shrink-0 rounded-lg bg-teal-500 px-4 py-1.5 text-sm font-medium hover:bg-teal-400 disabled:opacity-50"
      >
        {checking ? "Checking…" : "Wake up servers"}
      </button>
    </div>
  );
}

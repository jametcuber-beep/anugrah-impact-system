import { useEffect, useState } from "react";
import { checkHealth } from "../../lib/api";
import Button from "../ui/Button";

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

  if (online === null || online) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-2xl border border-border-beige/50 bg-charcoal px-6 py-4 text-sm text-cream-soft shadow-warm-lg">
      <span>Preview mode — start the API server for live ministry data.</span>
      <Button variant="secondary" onClick={wakeServers} disabled={checking} className="shrink-0 !py-2 !text-xs">
        {checking ? "Checking…" : "Connect API"}
      </Button>
    </div>
  );
}

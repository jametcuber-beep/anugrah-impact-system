const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export async function checkHealth(): Promise<{ status: string; mode: string }> {
  try {
    return await api("/health");
  } catch {
    return { status: "offline", mode: "demo" };
  }
}

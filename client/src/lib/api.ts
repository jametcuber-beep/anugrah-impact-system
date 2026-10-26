export type Role = "Super Admin" | "Admin Staff" | "Programs Staff" | "Finance Staff" | "Partner";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  initials: string;
  partnerName?: string;
};

const TOKEN_KEY = "anugrah_token";

export function getStoredToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token: string) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (res.status === 401 && !path.startsWith("/auth/")) {
    setStoredToken("");
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }
  if (!res.ok) {
    const err = data && typeof data === "object" && "error" in data ? String((data as { error: string }).error) : null;
    throw new Error(err || `API error: ${res.status}`);
  }
  return data as T;
}

export async function downloadFile(path: string, filename: string) {
  const headers = new Headers();
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API_BASE}${path}`, { headers, credentials: "include" });
  if (res.status === 401) {
    setStoredToken("");
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }
  if (!res.ok) {
    const text = await res.text();
    let message = `API error: ${res.status}`;
    try {
      const data = text ? JSON.parse(text) : null;
      if (data && typeof data === "object" && "error" in data) message = String((data as { error: string }).error);
    } catch {
      /* response was not JSON */
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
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

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

import type { AuthUser, Role } from "../types.js";
import { isPartner, publicRecord } from "../types.js";
import { listItems, type ListKey, type RecordItem } from "./data.js";

const READERS: Record<ListKey, Role[]> = {
  programs: ["Super Admin", "Admin Staff", "Programs Staff", "Partner"],
  projects: ["Super Admin", "Admin Staff", "Programs Staff", "Partner"],
  updates: ["Super Admin", "Admin Staff", "Programs Staff", "Partner"],
  media: ["Super Admin", "Admin Staff", "Programs Staff", "Partner"],
  donations: ["Super Admin", "Admin Staff", "Finance Staff", "Partner"],
  receipts: ["Super Admin", "Admin Staff", "Finance Staff", "Partner"],
  partners: ["Super Admin", "Admin Staff", "Finance Staff"],
  expenses: ["Super Admin", "Admin Staff", "Finance Staff"],
  reports: ["Super Admin", "Admin Staff", "Programs Staff", "Finance Staff", "Partner"],
  users: ["Super Admin"],
};

export function canReadList(user: AuthUser | null | undefined, key: ListKey) {
  if (!user) return true;
  return READERS[key].includes(user.role);
}

function str(v: unknown) {
  return String(v || "");
}

export function paginate<T>(items: T[], page = 1, limit = 50) {
  const p = Math.max(1, Number(page) || 1);
  const l = Math.min(100, Math.max(1, Number(limit) || 50));
  const start = (p - 1) * l;
  return {
    items: items.slice(start, start + l),
    total: items.length,
    page: p,
    limit: l,
    pages: Math.max(1, Math.ceil(items.length / l)),
  };
}

export async function scopedList(key: ListKey, user?: AuthUser | null): Promise<RecordItem[]> {
  const raw = (await listItems(key)).map((row) => publicRecord(row));
  if (!user) return raw;
  if (!canReadList(user, key)) return [];
  if (!isPartner(user)) return raw;

  const partner = user.partnerName || "";
  const donations = key === "donations" ? raw : (await listItems("donations")).map((row) => publicRecord(row));
  const mine = donations.filter((row) => str(row.partner) === partner);
  const myProjects = new Set(mine.map((row) => str(row.program)).filter(Boolean));
  const myPrograms = new Set(mine.flatMap((row) => [str(row.programSub), str(row.program)]).filter(Boolean));

  switch (key) {
    case "donations":
    case "receipts":
      return raw.filter((row) => str(row.partner) === partner);
    case "projects":
      return raw.filter((row) => row.visibility === "Partner" && myProjects.has(str(row.title)));
    case "programs":
      return raw.filter(
        (row) => row.visibility !== "Internal" && (myPrograms.has(str(row.name)) || myProjects.has(str(row.name)))
      );
    case "updates":
    case "media":
      return raw.filter((row) => row.visibility === "Partner" && myProjects.has(str(row.project)));
    case "reports":
      return raw.filter(
        (row) =>
          row.visibility === "Partner" &&
          (str(row.partner) === partner || str(row.partner) === "—" || !row.partner)
      );
    default:
      return [];
  }
}

/** Staff overview and compiled reports stay ministry-wide. Partners only see their own records. */
export async function overviewList(key: ListKey, user?: AuthUser | null): Promise<RecordItem[]> {
  if (user && isPartner(user)) {
    if (key === "partners") {
      const partner = user.partnerName || "";
      return (await listItems("partners"))
        .map((row) => publicRecord(row))
        .filter((row) => str(row.name) === partner);
    }
    return scopedList(key, user);
  }
  return (await listItems(key)).map((row) => publicRecord(row));
}

export function canReadItem(key: ListKey, item: RecordItem, user?: AuthUser | null, allowed?: RecordItem[]) {
  if (!user || !isPartner(user)) return true;
  const list = allowed || [];
  return list.some((row) => row.id === item.id);
}

import type { Model } from "mongoose";
import { dbConnected } from "../config/db.js";
import { mockData } from "../data/mockData.js";
import { withId } from "../models/index.js";
import {
  Program,
  Project,
  Partner,
  Donation,
  Expense,
  Update,
  Media,
  Receipt,
  Report,
  User,
} from "../models/index.js";

export type ListKey =
  | "programs"
  | "projects"
  | "partners"
  | "donations"
  | "expenses"
  | "updates"
  | "media"
  | "receipts"
  | "reports"
  | "users";

export type RecordItem = Record<string, unknown> & { id: string };

const models: Record<ListKey, Model<any>> = {
  programs: Program,
  projects: Project,
  partners: Partner,
  donations: Donation,
  expenses: Expense,
  updates: Update,
  media: Media,
  receipts: Receipt,
  reports: Report,
  users: User,
};

function cloneList(key: ListKey): RecordItem[] {
  return JSON.parse(JSON.stringify(mockData[key])) as RecordItem[];
}

const seedSnapshot: Record<ListKey, RecordItem[]> = {
  programs: cloneList("programs"),
  projects: cloneList("projects"),
  partners: cloneList("partners"),
  donations: cloneList("donations"),
  expenses: cloneList("expenses"),
  updates: cloneList("updates"),
  media: cloneList("media"),
  receipts: cloneList("receipts"),
  reports: cloneList("reports"),
  users: cloneList("users"),
};

const orgSnapshot = JSON.parse(JSON.stringify(mockData.settings.organization)) as Record<string, unknown>;

const memory: Record<ListKey, RecordItem[]> = {
  programs: mockData.programs as unknown as RecordItem[],
  projects: mockData.projects as unknown as RecordItem[],
  partners: mockData.partners as unknown as RecordItem[],
  donations: mockData.donations as unknown as RecordItem[],
  expenses: mockData.expenses as unknown as RecordItem[],
  updates: mockData.updates as unknown as RecordItem[],
  media: mockData.media as unknown as RecordItem[],
  receipts: mockData.receipts as unknown as RecordItem[],
  reports: mockData.reports as unknown as RecordItem[],
  users: mockData.users as unknown as RecordItem[],
};

export function isLedger(key: ListKey) {
  return key === "donations" || key === "expenses" || key === "receipts";
}

function serializeDocs(
  docs: Array<Record<string, unknown> & { _id: unknown; code?: string }>,
  ledger?: boolean
): RecordItem[] {
  return docs.map((raw) => {
    const base = withId(raw) as RecordItem;
    if (ledger && typeof raw.code === "string") {
      return { ...base, id: raw.code };
    }
    return base;
  });
}

function stripMeta(body: Record<string, unknown>) {
  const next = { ...body };
  delete next.id;
  delete next._id;
  return next;
}

function findMemory(key: ListKey, id: string) {
  return memory[key].find((i) => i.id === id);
}

function nextNumericId(key: ListKey) {
  const nums = memory[key]
    .map((i) => Number.parseInt(String(i.id), 10))
    .filter((n) => Number.isFinite(n));
  return String((nums.length ? Math.max(...nums) : 0) + 1);
}

export async function nextCode(prefix: string, key: ListKey, year?: number): Promise<string> {
  const timelineYear = year && year >= 1990 && year <= 2100 ? year : new Date().getFullYear();
  const items = await listItems(key);
  let max = 0;
  const pattern = new RegExp(`^${prefix}-${timelineYear}-(\\d+)$`);
  for (const item of items) {
    const code = String(item.code || item.id);
    const match = code.match(pattern);
    if (!match) continue;
    const num = Number.parseInt(match[1], 10);
    if (num > max) max = num;
  }
  return `${prefix}-${timelineYear}-${String(max + 1).padStart(3, "0")}`;
}

export type Timeline = "Historical" | "Current" | "Planned";

export function yearFromRecord(body: Record<string, unknown>, fallback = new Date().getFullYear()) {
  const explicit = Number(body.recordYear);
  if (explicit >= 1990 && explicit <= 2100) return explicit;
  const dated = String(body.date || body.donationDate || body.period || "");
  const match = dated.match(/(20\d{2})/);
  if (match) return Number(match[1]);
  return fallback;
}

export function timelineForYear(year: number, explicit?: unknown): Timeline {
  const value = String(explicit || "");
  if (value === "Historical" || value === "Current" || value === "Planned") return value;
  const now = new Date().getFullYear();
  if (year < now) return "Historical";
  if (year > now) return "Planned";
  return "Current";
}

/** Today when the year is the current year, otherwise 1 January of that year. */
export function dateLabelForYear(year: number) {
  const now = new Date();
  const stamp = year === now.getFullYear() ? now : new Date(year, 0, 1);
  return stamp.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export async function assignRecordIdentity(key: ListKey, body: Record<string, unknown>) {
  const prefix = RECORD_PREFIX[key];
  if (!prefix) return body;
  const year = yearFromRecord(body);
  body.recordYear = year;
  body.timeline = timelineForYear(year, body.timeline);
  body.version = 1;
  body.revisions = [];
  if (!body.code) body.code = await nextCode(prefix, key, year);
  if (!body.date && !body.donationDate && (key === "donations" || key === "expenses" || key === "updates" || key === "media")) {
    body.date = dateLabelForYear(year);
  }
  if (key === "receipts" && !body.generated) {
    body.generated = body.donationDate || dateLabelForYear(year);
  }
  return body;
}

export function withRevision(existing: RecordItem, body: Record<string, unknown>) {
  const version = Number(existing.version || 1);
  const revisions = Array.isArray(existing.revisions) ? [...existing.revisions] : [];
  revisions.push({
    version,
    at: new Date().toISOString(),
    timeline: String(existing.timeline || ""),
    note: "Saved",
  });
  body.version = version + 1;
  body.revisions = revisions;
  delete body.code;
  delete body.recordYear;
  if (body.timeline) body.timeline = timelineForYear(yearFromRecord(existing), body.timeline);
  return body;
}

export async function listItems(key: ListKey): Promise<RecordItem[]> {
  if (dbConnected()) {
    const docs = (await models[key].find().sort({ createdAt: -1 }).lean()) as Array<
      Record<string, unknown> & { _id: unknown; code?: string }
    >;
    return serializeDocs(docs, isLedger(key));
  }
  return memory[key].map((item) => ({ ...item }));
}

export async function getItem(key: ListKey, id: string): Promise<RecordItem | null> {
  if (dbConnected()) {
    let doc = isLedger(key) ? await models[key].findOne({ code: id }).lean() : null;
    if (!doc) {
      try {
        doc = await models[key].findById(id).lean();
      } catch {
        doc = null;
      }
    }
    if (!doc) return null;
    return serializeDocs(
      [doc as Record<string, unknown> & { _id: unknown; code?: string }],
      isLedger(key)
    )[0];
  }
  const found = findMemory(key, id);
  return found ? { ...found } : null;
}

export async function createItem(key: ListKey, body: Record<string, unknown>): Promise<RecordItem> {
  const payload = stripMeta(body);
  if (dbConnected()) {
    if (isLedger(key) && body.id && !payload.code) payload.code = body.id;
    const created = await models[key].create(payload);
    const raw = created.toObject() as Record<string, unknown> & { _id: unknown; code?: string };
    return serializeDocs([raw], isLedger(key))[0];
  }

  let id = typeof body.id === "string" ? body.id : "";
  if (isLedger(key)) {
    const code = String(payload.code || id);
    payload.code = code;
    id = code;
  } else if (!id) {
    id = nextNumericId(key);
  }
  const item = { ...payload, id } as RecordItem;
  memory[key].unshift(item);
  return { ...item };
}

export async function updateItem(
  key: ListKey,
  id: string,
  body: Record<string, unknown>
): Promise<RecordItem | null> {
  const payload = stripMeta(body);
  if (dbConnected()) {
    let updated = isLedger(key)
      ? await models[key].findOneAndUpdate({ code: id }, payload, { new: true }).lean()
      : null;
    if (!updated) {
      try {
        updated = await models[key].findByIdAndUpdate(id, payload, { new: true }).lean();
      } catch {
        updated = null;
      }
    }
    if (!updated) return null;
    return serializeDocs(
      [updated as Record<string, unknown> & { _id: unknown; code?: string }],
      isLedger(key)
    )[0];
  }

  const found = findMemory(key, id);
  if (!found) return null;
  Object.assign(found, payload);
  if (isLedger(key) && payload.code) found.id = String(payload.code);
  return { ...found };
}

export async function deleteItem(key: ListKey, id: string): Promise<boolean> {
  if (dbConnected()) {
    let deleted = isLedger(key) ? await models[key].findOneAndDelete({ code: id }) : null;
    if (!deleted) {
      try {
        deleted = await models[key].findByIdAndDelete(id);
      } catch {
        deleted = null;
      }
    }
    return Boolean(deleted);
  }
  const idx = memory[key].findIndex((i) => i.id === id);
  if (idx === -1) return false;
  memory[key].splice(idx, 1);
  return true;
}

export function resetMemory() {
  (Object.keys(memory) as ListKey[]).forEach((key) => {
    const copy = JSON.parse(JSON.stringify(seedSnapshot[key])) as RecordItem[];
    memory[key].splice(0, memory[key].length, ...copy);
  });
  Object.assign(mockData.settings.organization, JSON.parse(JSON.stringify(orgSnapshot)));
}

export function getMemoryOrg() {
  return mockData.settings.organization as unknown as Record<string, unknown>;
}

export const RECORD_PREFIX: Partial<Record<ListKey, string>> = {
  programs: "PRG",
  projects: "PRJ",
  partners: "PTR",
  donations: "DON",
  expenses: "EXP",
  updates: "UPD",
  media: "MED",
  receipts: "RCP",
  reports: "RPT",
};

function isYearCode(code: string, prefix: string) {
  return new RegExp(`^${prefix}-\\d{4}-\\d{3}$`).test(code);
}

/** Give every record a year-scoped ID such as DON-2024-001, plus timeline and version. */
export async function ensureRecordCodes() {
  const donationIds = new Map<string, string>();
  const order: ListKey[] = (Object.keys(RECORD_PREFIX) as ListKey[]).filter((key) => key !== "receipts");
  order.push("receipts");

  for (const key of order) {
    const prefix = RECORD_PREFIX[key];
    if (!prefix) continue;
    const items = await listItems(key);
    for (const item of items) {
      const current = String(item.code || item.id);
      const patch: Record<string, unknown> = {};
      if (key === "receipts" && item.donationCode && donationIds.has(String(item.donationCode))) {
        patch.donationCode = donationIds.get(String(item.donationCode));
      }
      if (isYearCode(current, prefix)) {
        const year = yearFromRecord(item);
        if (!item.recordYear) patch.recordYear = year;
        if (!item.timeline) patch.timeline = timelineForYear(year);
        if (!item.version) patch.version = 1;
      } else {
        const year = yearFromRecord(item);
        const code = await nextCode(prefix, key, year);
        if (key === "donations") donationIds.set(current, code);
        patch.code = code;
        patch.recordYear = year;
        patch.timeline = timelineForYear(year, item.timeline);
        patch.version = Number(item.version || 1);
      }
      if (Object.keys(patch).length) await updateItem(key, item.id, patch);
    }
  }
  await repairReceiptDonationCodes(donationIds);
}

/** Point receipts at the year-scoped donation ID after older codes such as DON-001 are rewritten. */
async function repairReceiptDonationCodes(donationIds: Map<string, string>) {
  const donations = await listItems("donations");
  const receipts = await listItems("receipts");
  for (const receipt of receipts) {
    const link = String(receipt.donationCode || "");
    if (!link || /^DON-\d{4}-\d{3}$/.test(link)) continue;
    const mapped = donationIds.get(link);
    const match =
      (mapped ? donations.find((donation) => donation.id === mapped) : undefined) ||
      donations.find(
        (donation) =>
          String(donation.partner) === String(receipt.partner) &&
          Number(donation.amount) === Number(receipt.amount) &&
          String(donation.date) === String(receipt.donationDate)
      );
    if (match && match.id !== link) {
      await updateItem("receipts", receipt.id, { donationCode: match.id });
    }
  }
}

export { seedSnapshot, orgSnapshot };

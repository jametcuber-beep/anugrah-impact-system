import { Router } from "express";
import { dbConnected } from "../config/db.js";
import { mockData } from "../data/mockData.js";
import { seedIfEmpty } from "../data/seed.js";
import { getMemoryOrg, resetMemory, ensureRecordCodes } from "../services/data.js";
import { retireDemoAccounts } from "../services/auth.js";
import { recalculateDerived } from "../services/business.js";
import { requireSuperAdmin, type AuthedRequest } from "../middleware/auth.js";
import { persistDataUrl } from "../services/storage.js";
import {
  Organization,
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

const router = Router();

function serializeOrg(org: { _id?: unknown } & Record<string, unknown>) {
  const { _id, ...rest } = org;
  return { id: _id ? String(_id) : "org", ...rest };
}

router.get("/organization", async (_req, res) => {
  try {
    if (dbConnected()) {
      let org = await Organization.findOne().lean();
      if (!org) {
        org = (await Organization.create(mockData.settings.organization)).toObject();
      }
      return res.json(serializeOrg(org as { _id?: unknown } & Record<string, unknown>));
    }
    res.json({ id: "org", ...getMemoryOrg() });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.put("/organization", requireSuperAdmin, async (req: AuthedRequest, res) => {
  try {
    const body = { ...(req.body || {}) };
    delete body.id;
    delete body._id;
    if (body.logoUrl) body.logoUrl = await persistDataUrl(body.logoUrl, "logo");
    if (dbConnected()) {
      const org = await Organization.findOneAndUpdate({}, body, { new: true, upsert: true }).lean();
      if (!org) return res.status(500).json({ error: "Failed to save" });
      return res.json(serializeOrg(org as { _id?: unknown } & Record<string, unknown>));
    }
    Object.assign(getMemoryOrg(), body);
    res.json({ id: "org", ...getMemoryOrg() });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post("/reset-demo", requireSuperAdmin, async (_req, res) => {
  try {
    if (!dbConnected()) {
      resetMemory();
      await retireDemoAccounts();
      await ensureRecordCodes();
      await recalculateDerived();
      return res.json({ message: "Demo data reset (in-memory)" });
    }
    await Promise.all([
      Program.deleteMany({}),
      Project.deleteMany({}),
      Partner.deleteMany({}),
      Donation.deleteMany({}),
      Expense.deleteMany({}),
      Update.deleteMany({}),
      Media.deleteMany({}),
      Receipt.deleteMany({}),
      Report.deleteMany({}),
      User.deleteMany({}),
      Organization.deleteMany({}),
    ]);
    await seedIfEmpty();
    await retireDemoAccounts();
    await ensureRecordCodes();
    await recalculateDerived();
    res.json({ message: "Database cleared and re-seeded with demo data" });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;

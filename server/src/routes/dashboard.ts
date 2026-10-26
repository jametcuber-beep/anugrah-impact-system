import { Router } from "express";
import {
  buildCashflow,
  buildDashboard,
  buildNotifications,
  buildRecentActivity,
  searchAll,
} from "../services/business.js";
import type { AuthedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req: AuthedRequest, res) => {
  try {
    res.json(await buildDashboard(req.user));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/stats", async (req: AuthedRequest, res) => {
  try {
    const data = await buildDashboard(req.user);
    res.json(data.stats);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/cashflow", async (req: AuthedRequest, res) => {
  try {
    res.json(await buildCashflow(6, req.user));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/project-status", async (req: AuthedRequest, res) => {
  try {
    const data = await buildDashboard(req.user);
    res.json(data.projectStatus);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/donations-by-program", async (req: AuthedRequest, res) => {
  try {
    const data = await buildDashboard(req.user);
    res.json(data.donationsByProgram);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/recent-activity", async (req: AuthedRequest, res) => {
  try {
    res.json(await buildRecentActivity(8, req.user));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/notifications", async (req: AuthedRequest, res) => {
  try {
    res.json(await buildNotifications(req.user));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

router.get("/search", async (req: AuthedRequest, res) => {
  try {
    res.json(await searchAll(String(req.query.q || ""), req.user));
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;

import { Router } from "express";
import { mockData } from "../data/mockData.js";

const router = Router();

router.get("/stats", (_req, res) => res.json(mockData.stats));
router.get("/cashflow", (_req, res) => res.json(mockData.cashflow));
router.get("/project-status", (_req, res) => res.json(mockData.projectStatus));
router.get("/donations-by-program", (_req, res) => res.json(mockData.donationsByProgram));
router.get("/recent-activity", (_req, res) => res.json(mockData.recentActivity));

router.get("/", (_req, res) => {
  res.json({
    stats: mockData.stats,
    cashflow: mockData.cashflow,
    projectStatus: mockData.projectStatus,
    donationsByProgram: mockData.donationsByProgram,
    recentActivity: mockData.recentActivity,
  });
});

export default router;

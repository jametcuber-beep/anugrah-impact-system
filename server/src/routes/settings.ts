import { Router } from "express";
import { mockData } from "../data/mockData.js";

const router = Router();

router.get("/organization", (_req, res) => {
  res.json(mockData.settings.organization);
});

router.put("/organization", (req, res) => {
  Object.assign(mockData.settings.organization, req.body);
  res.json(mockData.settings.organization);
});

router.post("/reset-demo", (_req, res) => {
  res.json({ message: "Demo data reset (mock — connect MongoDB for persistence)" });
});

export default router;

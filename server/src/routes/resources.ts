import { Router } from "express";
import { mockData } from "../data/mockData.js";

function crudRouter<T extends { id: string }>(items: T[], key = "items") {
  const router = Router();

  router.get("/", (_req, res) => res.json({ [key]: items, total: items.length }));

  router.get("/:id", (req, res) => {
    const item = items.find((i) => i.id === req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
  });

  return router;
}

export const programsRouter = crudRouter(mockData.programs, "programs");
export const projectsRouter = crudRouter(mockData.projects, "projects");
export const partnersRouter = crudRouter(mockData.partners, "partners");
export const donationsRouter = crudRouter(mockData.donations, "donations");
export const expensesRouter = crudRouter(mockData.expenses, "expenses");
export const updatesRouter = crudRouter(mockData.updates, "updates");
export const mediaRouter = crudRouter(mockData.media, "media");
export const receiptsRouter = crudRouter(mockData.receipts, "receipts");
export const reportsRouter = crudRouter(mockData.reports, "reports");
export const usersRouter = crudRouter(mockData.users, "users");

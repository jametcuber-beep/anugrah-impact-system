import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectDB, dbConnected } from "./config/db.js";
import { seedIfEmpty } from "./data/seed.js";
import { recalculateDerived } from "./services/business.js";
import { retireDemoAccounts } from "./services/auth.js";
import { ensureRecordCodes } from "./services/data.js";
import { describeStorage, openStoredUpload } from "./services/storage.js";
import { forbidPartnerWrites, requireAuth, requireFinanceWrite, requireProgramWrite, requireRole } from "./middleware/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import settingsRouter from "./routes/settings.js";
import authRouter from "./routes/auth.js";
import {
  programsRouter,
  projectsRouter,
  partnersRouter,
  donationsRouter,
  expensesRouter,
  updatesRouter,
  mediaRouter,
  receiptsRouter,
  reportsRouter,
  usersRouter,
} from "./routes/resources.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "8mb" }));
app.use(cookieParser());
const uploadsRoot = path.resolve(__dirname, "../../uploads");
app.use("/uploads", async (req, res, next) => {
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  const name = path.basename(req.path);
  if (!name) return next();
  try {
    await fs.access(path.join(uploadsRoot, name));
    return next();
  } catch {
    const stored = await openStoredUpload(name);
    if (!stored) return next();
    res.setHeader("Content-Type", stored.mime);
    stored.body.pipe(res);
  }
});
app.use("/uploads", express.static(uploadsRoot));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mode: dbConnected() ? "mongodb" : "demo",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRouter);

app.use("/api", requireAuth);
app.use("/api", forbidPartnerWrites);

app.use("/api/dashboard", dashboardRouter);
app.use("/api/programs", requireProgramWrite, programsRouter);
app.use("/api/projects", requireProgramWrite, projectsRouter);
app.use("/api/partners", requireFinanceWrite, partnersRouter);
app.use("/api/donations", requireFinanceWrite, donationsRouter);
app.use("/api/expenses", requireFinanceWrite, expensesRouter);
app.use("/api/updates", requireProgramWrite, updatesRouter);
app.use("/api/media", requireProgramWrite, mediaRouter);
app.use("/api/receipts", requireFinanceWrite, receiptsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/users", requireRole("Super Admin"), usersRouter);
app.use("/api/settings", settingsRouter);

async function start() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    const ok = await connectDB(mongoUri);
    if (ok) {
      await seedIfEmpty();
      await retireDemoAccounts();
      await ensureRecordCodes();
      await recalculateDerived();
    }
  } else {
    console.log("No MONGODB_URI — running in demo mode with in-memory data");
    await retireDemoAccounts();
    await ensureRecordCodes();
    await recalculateDerived();
  }

  if (process.env.NODE_ENV === "production") {
    const clientDist = path.resolve(__dirname, "../../client/dist");
    app.use(express.static(clientDist));
    app.get(/^(?!\/api)(?!\/uploads).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, "index.html"));
    });
  }

  app.listen(PORT, () => {
    console.log(`Anugrah API running on http://localhost:${PORT}`);
    console.log(`Mode: ${dbConnected() ? "mongodb" : "demo"}`);
    console.log(describeStorage());
  });
}

start();

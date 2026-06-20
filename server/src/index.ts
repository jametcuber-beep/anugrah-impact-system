import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB, dbConnected } from "./config/db.js";
import dashboardRouter from "./routes/dashboard.js";
import settingsRouter from "./routes/settings.js";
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

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    mode: dbConnected() ? "mongodb" : "demo",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/dashboard", dashboardRouter);
app.use("/api/programs", programsRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/partners", partnersRouter);
app.use("/api/donations", donationsRouter);
app.use("/api/expenses", expensesRouter);
app.use("/api/updates", updatesRouter);
app.use("/api/media", mediaRouter);
app.use("/api/receipts", receiptsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/users", usersRouter);
app.use("/api/settings", settingsRouter);

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    await connectDB(mongoUri);
  } else {
    console.log("No MONGODB_URI — running in demo mode with in-memory data");
  }

  app.listen(PORT, () => {
    console.log(`Anugrah API running on http://localhost:${PORT}`);
  });
}

start();

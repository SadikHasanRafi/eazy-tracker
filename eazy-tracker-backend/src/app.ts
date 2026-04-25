// ════════════════════════════════════════════════════════════════════════════════
// src/app.ts
// ════════════════════════════════════════════════════════════════════════════════

import express from "express";
import cors from "cors";
import "dotenv/config";
import phaseRoutes from "./routes/phases";
import weekRoutes  from "./routes/weeks";
import todoRoutes  from "./routes/todos";
import { errorHandler, notFound } from "./middleware/errorHandler";

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());




// ── Health ────────────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok", ts: new Date() }));

// ── Routes ────────────────────────────────────────────────────────────────────
// Phase > Week > Todo  (nested resource pattern)
app.use("/api/phases", phaseRoutes);
app.use("/api/phases/:phaseId/weeks", weekRoutes);
app.use("/api/phases/:phaseId/weeks/:weekId/todos", todoRoutes);

// ── Error handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;

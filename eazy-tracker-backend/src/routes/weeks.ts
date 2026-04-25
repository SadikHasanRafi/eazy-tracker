
// ════════════════════════════════════════════════════════════════════════════════
// src/routes/weeks.ts   — CRUD for Weeks (nested inside Phase)
// ════════════════════════════════════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from "express";
import { Phase } from "../models/Phase";
import mongoose from "mongoose";

const router = Router({ mergeParams: true }); // access :phaseId from parent

// GET /api/phases/:phaseId/weeks
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    res.json(phase.weeks.sort((a, b) => a.order - b.order));
  } catch (e) { next(e); }
});

// POST /api/phases/:phaseId/weeks
// Body: { title, days?, order? }
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, days, order } = req.body as { title: string; days?: string; order?: number };
    if (!title?.trim()) { res.status(400).json({ error: "title is required" }); return; }
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    phase.weeks.push({ _id: new mongoose.Types.ObjectId(), title, days: days ?? "", order: order ?? phase.weeks.length, todos: [] });
    await phase.save();
    res.status(201).json(phase.weeks[phase.weeks.length - 1]);
  } catch (e) { next(e); }
});

// PATCH /api/phases/:phaseId/weeks/:weekId
router.patch("/:weekId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, days, order } = req.body as Partial<{ title: string; days: string; order: number }>;
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.find(w => w._id?.toString() === req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    if (title !== undefined) week.title = title;
    if (days  !== undefined) week.days  = days;
    if (order !== undefined) week.order = order;
    await phase.save();
    res.json(week);
  } catch (e) { next(e); }
});

// DELETE /api/phases/:phaseId/weeks/:weekId
router.delete("/:weekId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.find(w => w._id?.toString() === req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    week.deleteOne();
    await phase.save();
    res.json({ message: "Week deleted" });
  } catch (e) { next(e); }
});

export default router;


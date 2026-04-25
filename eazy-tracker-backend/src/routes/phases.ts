
// ════════════════════════════════════════════════════════════════════════════════
// src/routes/phases.ts   — CRUD for Phases
// ════════════════════════════════════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from "express";
import { Phase } from "../models/Phase";

const router = Router();

// GET /api/phases — list all phases (sorted by order)
router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const phases = await Phase.find().sort({ order: 1 });
    res.json(phases);
  } catch (e) { next(e); }
});

// GET /api/phases/:id
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findById(req.params.id);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    res.json(phase);
  } catch (e) { next(e); }
});

// POST /api/phases — create phase
// Body: { title, color?, order? }
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, color, order } = req.body as { title: string; color?: string; order?: number };
    if (!title?.trim()) { res.status(400).json({ error: "title is required" }); return; }
    const count = await Phase.countDocuments();
    const phase = await Phase.create({ title, color, order: order ?? count });
    res.status(201).json(phase);
  } catch (e) { next(e); }
});

// PATCH /api/phases/:id — update title, color, order
router.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, color, order } = req.body as Partial<{ title: string; color: string; order: number }>;
    const update: Partial<{ title: string; color: string; order: number }> = {};
    if (title !== undefined) update.title = title;
    if (color !== undefined) update.color = color;
    if (order !== undefined) update.order = order;
    const phase = await Phase.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    res.json(phase);
  } catch (e) { next(e); }
});

// DELETE /api/phases/:id
router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findByIdAndDelete(req.params.id);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    res.json({ message: "Phase deleted" });
  } catch (e) { next(e); }
});

export default router;





// ════════════════════════════════════════════════════════════════════════════════
// src/routes/todos.ts   — CRUD for Todos (nested inside Phase > Week)
// ════════════════════════════════════════════════════════════════════════════════

import { Router, Request, Response, NextFunction } from "express";
import { Phase } from "../models/Phase";
import mongoose from "mongoose";

const router = Router({ mergeParams: true }); // access :phaseId, :weekId

// GET /api/phases/:phaseId/weeks/:weekId/todos
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.id(req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    res.json(week.todos.sort((a, b) => a.order - b.order));
  } catch (e) { next(e); }
});

// POST /api/phases/:phaseId/weeks/:weekId/todos
// Body: { text, order? }
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, order } = req.body as { text: string; order?: number };
    if (!text?.trim()) { res.status(400).json({ error: "text is required" }); return; }
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.id(req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    week.todos.push({ _id: new mongoose.Types.ObjectId(), text, done: false, order: order ?? week.todos.length });
    await phase.save();
    res.status(201).json(week.todos[week.todos.length - 1]);
  } catch (e) { next(e); }
});

// PATCH /api/phases/:phaseId/weeks/:weekId/todos/:todoId
// Body: { text?, done?, order? }
router.patch("/:todoId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, done, order } = req.body as Partial<{ text: string; done: boolean; order: number }>;
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.id(req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    const todo = week.todos.id(req.params.todoId);
    if (!todo) { res.status(404).json({ error: "Todo not found" }); return; }
    if (text  !== undefined) todo.text  = text;
    if (done  !== undefined) todo.done  = done;
    if (order !== undefined) todo.order = order;
    await phase.save();
    res.json(todo);
  } catch (e) { next(e); }
});

// DELETE /api/phases/:phaseId/weeks/:weekId/todos/:todoId
router.delete("/:todoId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phase = await Phase.findById(req.params.phaseId);
    if (!phase) { res.status(404).json({ error: "Phase not found" }); return; }
    const week = phase.weeks.id(req.params.weekId);
    if (!week) { res.status(404).json({ error: "Week not found" }); return; }
    const todo = week.todos.id(req.params.todoId);
    if (!todo) { res.status(404).json({ error: "Todo not found" }); return; }
    todo.deleteOne();
    await phase.save();
    res.json({ message: "Todo deleted" });
  } catch (e) { next(e); }
});

export default router;

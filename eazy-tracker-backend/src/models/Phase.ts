
// ════════════════════════════════════════════════════════════════════════════════
// src/models/Phase.ts
// ════════════════════════════════════════════════════════════════════════════════

import mongoose, { Document, Schema } from "mongoose";

export interface ITodo {
  _id: mongoose.Types.ObjectId;
  text: string;
  done: boolean;
  order: number;
}

export interface IWeek {
  _id: mongoose.Types.ObjectId;
  title: string;
  days: string;
  order: number;
  todos: ITodo[];
}

export interface IPhase extends Document {
  title: string;
  color: string;
  order: number;
  weeks: IWeek[];
  createdAt: Date;
  updatedAt: Date;
}

const TodoSchema = new Schema<ITodo>({
  text:  { type: String, required: true, trim: true },
  done:  { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { _id: true });

const WeekSchema = new Schema<IWeek>({
  title: { type: String, required: true, trim: true },
  days:  { type: String, default: "" },
  order: { type: Number, default: 0 },
  todos: [TodoSchema],
}, { _id: true });

const PhaseSchema = new Schema<IPhase>({
  title: { type: String, required: true, trim: true },
  color: { type: String, default: "#16a34a" },
  order: { type: Number, default: 0 },
  weeks: [WeekSchema],
}, { timestamps: true });

export const Phase = mongoose.model<IPhase>("Phase", PhaseSchema);



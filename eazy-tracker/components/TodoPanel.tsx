"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Phase, Week, Todo } from "@/lib/types";

interface Props {
  phase: Phase;
  week: Week;
  onReload: () => void;
}

export default function TodoPanel({ phase, week, onReload }: Props) {
  const [newText, setNewText] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  async function handleCreate() {
    if (!newText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await api.todos.create(phase._id, week._id, { text: newText.trim() });
      setNewText("");
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(todo: Todo) {
    try {
      await api.todos.update(phase._id, week._id, todo._id, { done: !todo.done });
      onReload();
    } catch { /* silent */ }
  }

  async function handleUpdate(todoId: string) {
    if (!editText.trim()) return;
    setLoading(true);
    try {
      await api.todos.update(phase._id, week._id, todoId, { text: editText.trim() });
      setEditId(null);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(todoId: string) {
    try {
      await api.todos.remove(phase._id, week._id, todoId);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }

  const sorted = [...week.todos].sort((a, b) => a.order - b.order);
  const total = sorted.length;
  const done = sorted.filter((t) => t.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const filtered = sorted.filter((t) => {
    if (filter === "pending") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border">
        <p className="text-label text-xs font-mono uppercase tracking-widest mb-0.5 truncate">
          <span style={{ color: phase.color }}>◆</span> {phase.title}{" "}
          <span className="text-muted">/ {week.title}</span>
        </p>
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl tracking-wide text-text">TODOS</h2>
          <div className="text-right">
            <p
              className="font-display text-3xl leading-none font-bold text-glow"
              style={{ color: pct === 100 ? "#00ff88" : "#e0e0e0" }}
            >
              {pct}%
            </p>
            <p className="text-label text-xs font-mono">{done}/{total} done</p>
          </div>
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <div className="progress-bar mt-3">
            <div
              className="progress-fill"
              style={{
                width: `${pct}%`,
                background: `linear-gradient(90deg, ${phase.color}88, ${phase.color})`,
              }}
            />
          </div>
        )}
      </div>

      {/* Add todo */}
      <div className="px-5 py-3 border-b border-border bg-surface">
        <div className="flex gap-2">
          <input
            className="input-base"
            placeholder="Add a task... (Enter to submit)"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            disabled={loading}
          />
          <button
            className="btn-accent"
            onClick={handleCreate}
            disabled={loading || !newText.trim()}
          >
            {loading ? "..." : "ADD"}
          </button>
        </div>
        {error && <p className="text-danger text-xs mt-1.5 font-mono">{error}</p>}
      </div>

      {/* Filter tabs */}
      {total > 0 && (
        <div className="flex gap-1 px-5 py-2.5 border-b border-border">
          {(["all", "pending", "done"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-mono px-3 py-1 rounded-sm transition-all ${
                filter === f
                  ? "text-black font-semibold"
                  : "text-muted hover:text-text"
              }`}
              style={{
                background: filter === f ? phase.color : "transparent",
              }}
            >
              {f === "all" ? `All (${total})` : f === "pending" ? `Pending (${total - done})` : `Done (${done})`}
            </button>
          ))}
        </div>
      )}

      {/* Todo list */}
      <div className="flex-1 overflow-y-auto px-5 py-2">
        {filtered.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-muted text-xs font-mono">
              {filter === "done"
                ? "Nothing completed yet. Get moving."
                : filter === "pending"
                ? "All done! 🎉"
                : "No tasks here. Add your first one above."}
            </p>
          </div>
        )}

        {filtered.map((todo, idx) => {
          const isEditing = editId === todo._id;

          return (
            <div
              key={todo._id}
              className="py-2.5 border-b border-border last:border-0 group animate-slide-up"
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              {isEditing ? (
                <div className="flex gap-2">
                  <input
                    className="input-base"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUpdate(todo._id)}
                    autoFocus
                  />
                  <button className="btn-accent" onClick={() => handleUpdate(todo._id)}>✓</button>
                  <button className="btn-ghost" onClick={() => setEditId(null)}>✕</button>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="custom-check mt-0.5"
                    checked={todo.done}
                    onChange={() => handleToggle(todo)}
                  />
                  <span
                    className={`flex-1 text-sm font-mono leading-relaxed transition-all ${
                      todo.done ? "line-through text-muted" : "text-text"
                    }`}
                  >
                    {todo.text}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      className="btn-ghost text-xs px-1.5 py-0.5"
                      onClick={() => { setEditId(todo._id); setEditText(todo.text); }}
                    >
                      ✎
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => handleDelete(todo._id)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer summary */}
      {total > 0 && (
        <div className="px-5 py-3 border-t border-border">
          <div className="flex justify-between text-xs font-mono text-muted">
            <span>week: {week.title}</span>
            <span>
              {pct === 100 ? (
                <span style={{ color: "#00ff88" }}>✓ COMPLETE</span>
              ) : (
                <span>{total - done} remaining</span>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

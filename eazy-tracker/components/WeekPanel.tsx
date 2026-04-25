"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Phase, Week } from "@/lib/types";

interface Props {
  phase: Phase;
  selectedWeekId: string | null;
  onSelect: (week: Week) => void;
  onReload: () => void;
}

export default function WeekPanel({ phase, selectedWeekId, onSelect, onReload }: Props) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDays, setNewDays] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDays, setEditDays] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!newTitle.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await api.weeks.create(phase._id, {
        title: newTitle.trim(),
        days: newDays.trim(),
      });
      setNewTitle("");
      setNewDays("");
      setAdding(false);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(weekId: string) {
    if (!editTitle.trim()) return;
    setLoading(true);
    try {
      await api.weeks.update(phase._id, weekId, {
        title: editTitle.trim(),
        days: editDays.trim(),
      });
      setEditId(null);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(weekId: string, weekTitle: string) {
    if (!confirm(`Delete "${weekTitle}"? All todos will be lost.`)) return;
    setLoading(true);
    try {
      await api.weeks.remove(phase._id, weekId);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  const sorted = [...phase.weeks].sort((a, b) => a.order - b.order);

  function getStats(week: Week) {
    const total = week.todos.length;
    const done = week.todos.filter((t) => t.done).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  return (
    <div className="flex flex-col h-full panel-sep">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-label text-xs font-mono uppercase tracking-widest mb-0.5 truncate">
              <span style={{ color: phase.color }}>◆</span> {phase.title}
            </p>
            <h2 className="font-display text-xl tracking-wide text-text">WEEKS</h2>
          </div>
          <button
            className="btn-accent flex-shrink-0"
            onClick={() => { setAdding(true); setError(null); }}
          >
            + NEW
          </button>
        </div>
      </div>

      {/* Add form */}
      {adding && (
        <div className="px-4 py-3 border-b border-border bg-surface animate-slide-up">
          <input
            className="input-base mb-2"
            placeholder="Week title (e.g. Week 1)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !newDays && handleCreate()}
            autoFocus
          />
          <input
            className="input-base mb-2"
            placeholder="Days (e.g. Mon–Sun) — optional"
            value={newDays}
            onChange={(e) => setNewDays(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          />
          <div className="flex gap-2">
            <button className="btn-accent" onClick={handleCreate} disabled={loading}>
              {loading ? "..." : "Create"}
            </button>
            <button className="btn-ghost" onClick={() => { setAdding(false); setNewTitle(""); setNewDays(""); }}>
              Cancel
            </button>
          </div>
          {error && <p className="text-danger text-xs mt-2 font-mono">{error}</p>}
        </div>
      )}

      {/* Week list */}
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 && !adding && (
          <div className="px-4 py-8 text-center">
            <p className="text-muted text-xs font-mono">No weeks in this phase.</p>
            <p className="text-muted text-xs font-mono opacity-60 mt-1">Break it into weeks.</p>
          </div>
        )}

        {sorted.map((week, idx) => {
          const stats = getStats(week);
          const isSelected = week._id === selectedWeekId;
          const isEditing = editId === week._id;

          return (
            <div
              key={week._id}
              className={`px-4 py-3 row-hover cursor-pointer border-b border-border group animate-slide-up ${
                isSelected ? "item-active" : ""
              }`}
              style={{ animationDelay: `${idx * 40}ms` }}
              onClick={() => !isEditing && onSelect(week)}
            >
              {isEditing ? (
                <div onClick={(e) => e.stopPropagation()} className="flex flex-col gap-2">
                  <input
                    className="input-base"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                  />
                  <input
                    className="input-base"
                    value={editDays}
                    onChange={(e) => setEditDays(e.target.value)}
                    placeholder="Days range..."
                    onKeyDown={(e) => e.key === "Enter" && handleUpdate(week._id)}
                  />
                  <div className="flex gap-2">
                    <button className="btn-accent" onClick={() => handleUpdate(week._id)}>✓</button>
                    <button className="btn-ghost" onClick={() => setEditId(null)}>✕</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-text text-sm font-mono font-medium truncate">{week.title}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="btn-ghost text-xs px-1.5 py-0.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditId(week._id);
                          setEditTitle(week.title);
                          setEditDays(week.days);
                        }}
                      >
                        ✎
                      </button>
                      <button
                        className="btn-danger"
                        onClick={(e) => { e.stopPropagation(); handleDelete(week._id, week.title); }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {week.days && (
                    <p className="text-label text-xs font-mono mb-1.5">{week.days}</p>
                  )}

                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-label text-xs font-mono">
                      {stats.done}/{stats.total} tasks
                    </span>
                    {stats.total > 0 && (
                      <span
                        className="text-xs font-mono font-semibold"
                        style={{ color: stats.pct === 100 ? "#00ff88" : "#555" }}
                      >
                        {stats.pct}%
                      </span>
                    )}
                  </div>

                  {stats.total > 0 && (
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${stats.pct}%` }}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

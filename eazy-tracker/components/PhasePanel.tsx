"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Phase } from "@/lib/types";

const COLORS = [
  "#00ff88", "#00aaff", "#ff6b35", "#ff3366",
  "#aa55ff", "#ffcc00", "#ff8800", "#00ffdd",
];

interface Props {
  phases: Phase[];
  selectedId: string | null;
  onSelect: (phase: Phase) => void;
  onReload: () => void;
}

export default function PhasePanel({ phases, selectedId, onSelect, onReload }: Props) {
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newColor, setNewColor] = useState("#00ff88");
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    if (!newTitle.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await api.phases.create({ title: newTitle.trim(), color: newColor });
      setNewTitle("");
      setAdding(false);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate(id: string) {
    if (!editTitle.trim()) return;
    setLoading(true);
    try {
      await api.phases.update(id, { title: editTitle.trim() });
      setEditId(null);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(phase: Phase) {
    if (!confirm(`Delete phase "${phase.title}"? All weeks and todos will be lost.`)) return;
    setLoading(true);
    try {
      await api.phases.remove(phase._id);
      onReload();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  async function handleColorChange(phase: Phase, color: string) {
    try {
      await api.phases.update(phase._id, { color });
      onReload();
    } catch { /* silent */ }
  }

  const sorted = [...phases].sort((a, b) => a.order - b.order);

  // Calculate total todos and done per phase
  function getStats(phase: Phase) {
    let total = 0, done = 0;
    for (const w of phase.weeks) {
      total += w.todos.length;
      done += w.todos.filter((t) => t.done).length;
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  return (
    <div className="flex flex-col h-full panel-sep">
      {/* Header */}
      <div className="px-4 py-4 border-b border-border flex items-center justify-between">
        <div>
          <p className="text-label text-xs font-mono uppercase tracking-widest mb-0.5">Missions</p>
          <h2 className="font-display text-xl tracking-wide text-text">PHASES</h2>
        </div>
        <button
          className="btn-accent"
          onClick={() => { setAdding(true); setError(null); }}
        >
          + NEW
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div className="px-4 py-3 border-b border-border bg-surface animate-slide-up">
          <input
            className="input-base mb-2"
            placeholder="Phase title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            autoFocus
          />
          <div className="flex gap-1.5 mb-2 flex-wrap">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setNewColor(c)}
                style={{
                  background: c,
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  border: newColor === c ? "2px solid #fff" : "2px solid transparent",
                  cursor: "pointer",
                  transition: "transform 0.1s",
                  transform: newColor === c ? "scale(1.2)" : "scale(1)",
                }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button className="btn-accent" onClick={handleCreate} disabled={loading}>
              {loading ? "..." : "Create"}
            </button>
            <button className="btn-ghost" onClick={() => { setAdding(false); setNewTitle(""); }}>
              Cancel
            </button>
          </div>
          {error && <p className="text-danger text-xs mt-2 font-mono">{error}</p>}
        </div>
      )}

      {/* Phase list */}
      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 && !adding && (
          <div className="px-4 py-8 text-center">
            <p className="text-muted text-xs font-mono">No phases yet.</p>
            <p className="text-muted text-xs font-mono opacity-60 mt-1">Create your first mission.</p>
          </div>
        )}

        {sorted.map((phase, idx) => {
          const stats = getStats(phase);
          const isSelected = phase._id === selectedId;
          const isEditing = editId === phase._id;

          return (
            <div
              key={phase._id}
              className={`px-4 py-3 row-hover cursor-pointer border-b border-border group animate-slide-up ${
                isSelected ? "item-active" : ""
              }`}
              style={{ animationDelay: `${idx * 40}ms` }}
              onClick={() => !isEditing && onSelect(phase)}
            >
              {isEditing ? (
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <input
                    className="input-base"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUpdate(phase._id)}
                    autoFocus
                  />
                  <button className="btn-accent" onClick={() => handleUpdate(phase._id)}>✓</button>
                  <button className="btn-ghost" onClick={() => setEditId(null)}>✕</button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="phase-dot" style={{ background: phase.color }} />
                      <span className="text-text text-sm font-mono font-medium truncate">
                        {phase.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        className="btn-ghost text-xs px-1.5 py-0.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditId(phase._id);
                          setEditTitle(phase.title);
                        }}
                      >
                        ✎
                      </button>
                      <button
                        className="btn-danger"
                        onClick={(e) => { e.stopPropagation(); handleDelete(phase); }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-label text-xs font-mono">
                      {phase.weeks.length} week{phase.weeks.length !== 1 ? "s" : ""}
                      {" · "}
                      {stats.done}/{stats.total} tasks
                    </span>
                    <span
                      className="text-xs font-mono font-semibold"
                      style={{ color: stats.pct === 100 ? "#00ff88" : "#666" }}
                    >
                      {stats.pct}%
                    </span>
                  </div>

                  {/* Progress */}
                  {stats.total > 0 && (
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${stats.pct}%`,
                          background: `linear-gradient(90deg, ${phase.color}99, ${phase.color})`,
                        }}
                      />
                    </div>
                  )}

                  {/* Color swatches on hover */}
                  <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={(e) => { e.stopPropagation(); handleColorChange(phase, c); }}
                        style={{
                          background: c,
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          border: phase.color === c ? "1.5px solid #fff" : "none",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

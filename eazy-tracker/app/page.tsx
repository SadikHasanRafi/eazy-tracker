"use client";

import { useCallback, useEffect, useState, useContext } from "react";
import { ThemeContext } from "./layout";
function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  return (
    <button
      className="btn-ghost text-xs"
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      style={{ minWidth: 32 }}
    >
      {theme === "dark" ? "🌙" : "☀️"}
    </button>
  );
}
import { api } from "@/lib/api";
import type { Phase, Week } from "@/lib/types";
import PhasePanel from "@/components/PhasePanel";
import WeekPanel from "@/components/WeekPanel";
import TodoPanel from "@/components/TodoPanel";

export default function Home() {
  const [phases, setPhases] = useState<Phase[]>([]);
  const [selectedPhase, setSelectedPhase] = useState<Phase | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<Week | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"phases" | "weeks" | "todos">("phases");

  const load = useCallback(async () => {
    try {
      const data = await api.phases.list();
      setPhases(data);

      // Sync selectedPhase with fresh data
      if (selectedPhase) {
        const fresh = data.find((p) => p._id === selectedPhase._id);
        if (fresh) {
          setSelectedPhase(fresh);
          // Sync selectedWeek
          if (selectedWeek) {
            const freshWeek = fresh.weeks.find((w) => w._id === selectedWeek._id);
            setSelectedWeek(freshWeek ?? null);
          }
        } else {
          setSelectedPhase(null);
          setSelectedWeek(null);
        }
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [selectedPhase, selectedWeek]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handlePhaseSelect(phase: Phase) {
    setSelectedPhase(phase);
    setSelectedWeek(null);
    setMobileView("weeks");
  }

  function handleWeekSelect(week: Week) {
    setSelectedWeek(week);
    setMobileView("todos");
  }

  // Grand total stats
  const totalPhases = phases.length;
  const totalTodos = phases.flatMap((p) => p.weeks.flatMap((w) => w.todos)).length;
  const doneTodos = phases.flatMap((p) => p.weeks.flatMap((w) => w.todos)).filter((t) => t.done).length;
  const overallPct = totalTodos ? Math.round((doneTodos / totalTodos) * 100) : 0;

  return (
    <div className="flex flex-col h-screen overflow-hidden relative z-10">
      {/* ── Top bar ─────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border bg-surface flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: "#00ff88", boxShadow: "0 0 6px #00ff88" }}
            />
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: "#ffcc00", opacity: 0.5 }}
            />
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: "#ff4444", opacity: 0.5 }}
            />
          </div>
          <h1 className="font-display text-lg tracking-widest text-text">
            COMEBACK<span style={{ color: "#00ff88" }}>_</span>TRACKER
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Global stats */}
          <div className="hidden sm:flex items-center gap-4 text-xs font-mono">
            <span className="text-muted">
              {totalPhases} phase{totalPhases !== 1 ? "s" : ""}
            </span>
            <span className="text-muted">
              {doneTodos}/{totalTodos} tasks
            </span>
            <span
              className="font-semibold"
              style={{ color: overallPct === 100 ? "var(--accent)" : "#666" }}
            >
              {overallPct}% overall
            </span>
          </div>
          <ThemeToggle />
          <button
            onClick={load}
            className="btn-ghost text-xs"
            title="Refresh"
          >
            ↻ Sync
          </button>
        </div>
      </header>

      {/* ── Mobile nav tabs ─────────────────────────────────────────── */}
      <div className="flex sm:hidden border-b border-border bg-surface flex-shrink-0">
        {(["phases", "weeks", "todos"] as const).map((v) => (
          <button
            key={v}
            onClick={() => setMobileView(v)}
            disabled={v === "weeks" && !selectedPhase || v === "todos" && !selectedWeek}
            className="flex-1 py-2.5 text-xs font-mono uppercase tracking-wider transition-all"
            style={{
              color: mobileView === v ? "#00ff88" : "#555",
              borderBottom: mobileView === v ? "2px solid #00ff88" : "2px solid transparent",
            }}
          >
            {v}
          </button>
        ))}
      </div>

      {/* ── Body ────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div
              className="inline-block w-6 h-6 border-2 rounded-full mb-3"
              style={{
                borderColor: "#00ff8840",
                borderTopColor: "#00ff88",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <p className="text-label text-xs font-mono tracking-widest">LOADING...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <div
            className="border rounded-md p-6 max-w-md text-center"
            style={{ borderColor: "#ff4444", background: "rgba(255,68,68,0.05)" }}
          >
            <p className="text-danger font-display text-xl mb-2">CONNECTION ERROR</p>
            <p className="text-muted text-xs font-mono mb-4">{error}</p>
            <p className="text-muted text-xs font-mono mb-4">
              Make sure your backend is running at{" "}
              <code className="text-text">{process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}</code>
            </p>
            <button className="btn-accent" onClick={load}>Retry</button>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden flex">
          {/* ─── Desktop: 3-column ─────────────────────────────────── */}
          {/* Phase panel */}
          <div
            className="hidden sm:flex flex-col flex-shrink-0"
            style={{ width: 260 }}
          >
            <PhasePanel
              phases={phases}
              selectedId={selectedPhase?._id ?? null}
              onSelect={handlePhaseSelect}
              onReload={load}
            />
          </div>

          {/* Week panel */}
          <div
            className="hidden sm:flex flex-col flex-shrink-0"
            style={{ width: 240 }}
          >
            {selectedPhase ? (
              <WeekPanel
                phase={selectedPhase}
                selectedWeekId={selectedWeek?._id ?? null}
                onSelect={handleWeekSelect}
                onReload={load}
              />
            ) : (
              <EmptyState message="Select a phase to see its weeks." />
            )}
          </div>

          {/* Todo panel */}
          <div className="hidden sm:flex flex-col flex-1 min-w-0">
            {selectedPhase && selectedWeek ? (
              <TodoPanel
                phase={selectedPhase}
                week={selectedWeek}
                onReload={load}
              />
            ) : (
              <EmptyState
                message={
                  selectedPhase
                    ? "Select a week to see its todos."
                    : "Select a phase → week to see todos."
                }
              />
            )}
          </div>

          {/* ─── Mobile: single panel ──────────────────────────────── */}
          <div className="flex sm:hidden flex-col flex-1 min-w-0">
            {mobileView === "phases" && (
              <PhasePanel
                phases={phases}
                selectedId={selectedPhase?._id ?? null}
                onSelect={handlePhaseSelect}
                onReload={load}
              />
            )}
            {mobileView === "weeks" && selectedPhase && (
              <WeekPanel
                phase={selectedPhase}
                selectedWeekId={selectedWeek?._id ?? null}
                onSelect={handleWeekSelect}
                onReload={load}
              />
            )}
            {mobileView === "todos" && selectedPhase && selectedWeek && (
              <TodoPanel
                phase={selectedPhase}
                week={selectedWeek}
                onReload={load}
              />
            )}
          </div>
        </div>
      )}

      {/* Spinner keyframes */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex-1 flex items-center justify-center border-l border-border">
      <div className="text-center px-6">
        <div
          className="text-4xl mb-3 opacity-20 font-display"
          style={{ color: "#00ff88" }}
        >
          ◆
        </div>
        <p className="text-muted text-xs font-mono">{message}</p>
      </div>
    </div>
  );
}

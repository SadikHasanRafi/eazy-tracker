const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function req<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Phases ────────────────────────────────────────────────────────────────────
export const api = {
  phases: {
    list: () => req<import("./types").Phase[]>("/api/phases"),

    create: (data: { title: string; color?: string; order?: number }) =>
      req<import("./types").Phase>("/api/phases", {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (
      id: string,
      data: Partial<{ title: string; color: string; order: number }>
    ) =>
      req<import("./types").Phase>(`/api/phases/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),

    remove: (id: string) =>
      req<{ message: string }>(`/api/phases/${id}`, { method: "DELETE" }),
  },

  // ── Weeks ───────────────────────────────────────────────────────────────────
  weeks: {
    create: (
      phaseId: string,
      data: { title: string; days?: string; order?: number }
    ) =>
      req<import("./types").Week>(`/api/phases/${phaseId}/weeks`, {
        method: "POST",
        body: JSON.stringify(data),
      }),

    update: (
      phaseId: string,
      weekId: string,
      data: Partial<{ title: string; days: string; order: number }>
    ) =>
      req<import("./types").Week>(
        `/api/phases/${phaseId}/weeks/${weekId}`,
        { method: "PATCH", body: JSON.stringify(data) }
      ),

    remove: (phaseId: string, weekId: string) =>
      req<{ message: string }>(`/api/phases/${phaseId}/weeks/${weekId}`, {
        method: "DELETE",
      }),
  },

  // ── Todos ───────────────────────────────────────────────────────────────────
  todos: {
    create: (
      phaseId: string,
      weekId: string,
      data: { text: string; order?: number }
    ) =>
      req<import("./types").Todo>(
        `/api/phases/${phaseId}/weeks/${weekId}/todos`,
        { method: "POST", body: JSON.stringify(data) }
      ),

    update: (
      phaseId: string,
      weekId: string,
      todoId: string,
      data: Partial<{ text: string; done: boolean; order: number }>
    ) =>
      req<import("./types").Todo>(
        `/api/phases/${phaseId}/weeks/${weekId}/todos/${todoId}`,
        { method: "PATCH", body: JSON.stringify(data) }
      ),

    remove: (phaseId: string, weekId: string, todoId: string) =>
      req<{ message: string }>(
        `/api/phases/${phaseId}/weeks/${weekId}/todos/${todoId}`,
        { method: "DELETE" }
      ),
  },
};

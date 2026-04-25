# Comeback Tracker — Next.js Frontend

A dark "war room" style frontend for the Phase → Week → Todo tracker API.

## Stack
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- Fonts: Oswald (display) + JetBrains Mono (body)

## Setup

```bash
# 1. Install deps
npm install

# 2. Set your API URL
# Edit .env.local:
NEXT_PUBLIC_API_URL=http://localhost:4000

# 3. Start the backend (see backend repo)

# 4. Run the frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **3-panel layout**: Phases → Weeks → Todos (desktop)
- **Mobile responsive**: tab-based single-panel navigation
- **Full CRUD** on all three levels
- **Color picker** per phase with 8 accent colors
- **Progress bars** showing completion % at every level
- **Filter todos** by All / Pending / Done
- **Inline editing** — click ✎ to rename anything in place
- **Live sync** — ↻ Sync button reloads all data from API
- **Connection error** state with retry button

## Project Structure

```
app/
  layout.tsx       — Root layout + font imports
  page.tsx         — Main 3-panel page (client component)
  globals.css      — Base styles, Tailwind, animations
components/
  PhasePanel.tsx   — Left sidebar: phase list + CRUD
  WeekPanel.tsx    — Middle: weeks for selected phase
  TodoPanel.tsx    — Right: todos for selected week
lib/
  api.ts           — API client (all fetch calls)
  types.ts         — TypeScript interfaces
```

## API Expected
Backend running the Express + MongoDB API with routes:
- `GET/POST /api/phases`
- `PATCH/DELETE /api/phases/:id`
- `POST/PATCH/DELETE /api/phases/:phaseId/weeks/:weekId`
- `POST/PATCH/DELETE /api/phases/:phaseId/weeks/:weekId/todos/:todoId`

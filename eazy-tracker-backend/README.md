# Eazy Tracker Backend

A simple Phase → Week → Todo tracker API.

---

## File Structure

```
src/
├── models/
│   ├── Todo.ts
│   ├── Week.ts
│   └── Phase.ts
├── routes/
│   ├── phases.ts
│   ├── weeks.ts
│   └── todos.ts
├── middleware/
│   └── errorHandler.ts
├── app.ts
└── server.ts
```

**Root Files:**
- `.env`
- `package.json`
- `tsconfig.json`

---

## API Reference

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service health check |

---

### Phases

| Method | Endpoint | Request Body | Description |
|--------|----------|--------------|-------------|
| GET | `/api/phases` | — | List all phases |
| POST | `/api/phases` | `{ title, color?, order? }` | Create a phase |
| GET | `/api/phases/:phaseId` | — | Get phase by ID |
| PATCH | `/api/phases/:phaseId` | `{ title?, color?, order? }` | Update phase |
| DELETE | `/api/phases/:phaseId` | — | Delete phase |

---

### Weeks

| Method | Endpoint | Request Body | Description |
|--------|----------|--------------|-------------|
| GET | `/api/phases/:phaseId/weeks` | — | List weeks in a phase |
| POST | `/api/phases/:phaseId/weeks` | `{ title, days?, order? }` | Create a week |
| PATCH | `/api/phases/:phaseId/weeks/:weekId` | `{ title?, days?, order? }` | Update week |
| DELETE | `/api/phases/:phaseId/weeks/:weekId` | — | Delete week |

---

### Todos

| Method | Endpoint | Request Body | Description |
|--------|----------|--------------|-------------|
| GET | `/api/phases/:phaseId/weeks/:weekId/todos` | — | List todos in a week |
| POST | `/api/phases/:phaseId/weeks/:weekId/todos` | `{ text, order? }` | Create a todo |
| PATCH | `/api/phases/:phaseId/weeks/:weekId/todos/:todoId` | `{ text?, done?, order? }` | Update todo |
| DELETE | `/api/phases/:phaseId/weeks/:weekId/todos/:todoId` | — | Delete todo |

---

## Request Body Notes

- `color?` — Optional hex color code (e.g., `#FF5733`)
- `order?` — Optional integer for sorting
- `days?` — Optional number of days in the week
- `done?` — Optional boolean to mark todo complete
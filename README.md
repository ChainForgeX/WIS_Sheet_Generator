# AI Work Instruction Sheet (WIS) Generator

Full-stack MERN app that generates a Work Instruction Sheet PDF from a
machine manual PDF + a sample WIS PDF, using an LLM on the backend.

```
wis-generator-combined/
  frontend/   React + Vite + TypeScript + Tailwind (UI)
  backend/    Node + Express + MongoDB + BullMQ + OpenAI (API)
```

## Quick start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env     # fill in MONGO_URI, OPENAI_API_KEY, REDIS_URL
npm run dev               # starts on http://localhost:5003
```
Requires MongoDB and Redis running locally (or hosted equivalents).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev                # starts on http://localhost:5173
```

To connect the frontend to the real backend instead of the built-in
mocks:
1. In `frontend/src/services/api.ts`, set `USE_MOCKS = false`.
2. Point `client`'s `baseURL` at `http://localhost:5003/api`, or add a
   dev proxy for `/api` in `frontend/vite.config.ts`.

## API contract

| Endpoint | Method | Payload | Response |
|---|---|---|---|
| `/api/upload` | POST | multipart: `manual`, `wis` | `{ uploadId }` |
| `/api/generate` | POST | `{ uploadId }` | `{ status: "processing" }` |
| `/api/status/:id` | GET | — | `{ progress, stage }` |
| `/api/download/:id` | GET | — | PDF file |

See `backend/README` sections in the code comments (`server.js`,
`queue/worker.js`) for how the generation pipeline runs, and
`frontend/README.md` for frontend-specific details.

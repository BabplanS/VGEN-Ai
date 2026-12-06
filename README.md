# VGEN AI

VGEN is organized as a small monorepo. The React application and FastAPI service live in separate folders and run as separate processes.

## Project layout

```text
VGEN/
├── frontend/   React, TypeScript, Vite, and Tailwind
├── backend/    FastAPI, Gemini integration, and database layer
├── compose.yaml
├── PRODUCT.md
└── PROJECT_STATUS.md
```

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `VITE_API_BASE_URL` from `frontend/.env`; see `frontend/.env.example`.

## Run the backend

Follow [backend/README.md](backend/README.md) to configure the database and Gemini API, then start the API from the repository root.

## Build the frontend

```bash
cd frontend
npm run build
```

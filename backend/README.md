# VGEN API (Project Setup → Story Studio)

## Setup

1. Create a Supabase project, open **Connect**, and copy the PostgreSQL connection string. For a persistent FastAPI process, use the direct connection; if your network is IPv4-only, choose the session pooler instead.
2. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/api-keys).
   Gemini Image generation requires an enabled paid billing tier for the configured image model; the API may return 429 when only free-tier quota is available.
3. From the project root, create and activate a virtual environment:
   `python3 -m venv .venv && source .venv/bin/activate`
4. Install `backend/requirements.txt` with `pip install -r backend/requirements.txt`.
5. Copy `backend/.env.example` to `backend/.env`. Set the Supabase `DATABASE_URL` and `GEMINI_API_KEY` there. Never paste either secret into frontend code or chat.
6. Run the API from the project root with `uvicorn backend.app.main:app --reload --port 8000`.
7. Open `http://localhost:8000/docs` to inspect the API.

For local PostgreSQL development instead, uncomment the local `DATABASE_URL` in `backend/.env.example` and start the optional database with `docker compose up -d postgres`.

The API creates the initial tables on startup for this first vertical slice. Before production, replace startup table creation with versioned Alembic migrations.

## Endpoints

- `GET /api/v1/health`
- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `POST /api/v1/projects/{project_id}/story-generations`
- `GET /api/v1/generation-jobs/{job_id}`
- `POST /api/v1/projects/{project_id}/characters/{character_id}/image-generations`
- `GET /api/v1/character-assets/{character_id}/image`
- `PUT /api/v1/projects/{project_id}/story-versions/{version_id}`
- `POST /api/v1/projects/{project_id}/story-versions/{version_id}/approve`

The story prompt is versioned under `backend/app/prompts/`. Gemini returns JSON constrained by the story/similarity schemas. API keys stay on the server and must never be added to Vite variables.


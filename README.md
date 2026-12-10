# BriefReady

> **"From Vague Requests to Verified Project Scope."**

BriefReady is a full-stack AI requirement intelligence platform that turns vague, incomplete client project requests into structured, evidence-backed, editable project briefs.

## Core Product Principle

**NEVER INVENT REQUIREMENTS.**

- **Confirmed**: Explicitly stated in the original request with verified substring evidence.
- **Unclear**: Mentioned in the request, but subjective or ambiguous (e.g., `"modern"`, `"ASAP"`).
- **Missing**: Applicable project decision that was never provided (`evidence: null`).

Every confirmed and unclear requirement is verified against the exact characters of the original request. Unsupported AI quotes are automatically rejected and flagged for human review.

---

## Architecture

- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons, browser `localStorage` caching, and Vitest + Testing Library.
- **Backend (`backend/`)**: Python, FastAPI, Pydantic v2, SQLAlchemy (SQLite by default, PostgreSQL-ready via `DATABASE_URL`), official `google-genai` SDK, and ReportLab PDF generation.

### Key Routes

- `/` — SaaS Landing Page
- `/dashboard` — Overview & live saved-analysis metrics
- `/analyze` — Project Request Analysis Workspace (with 6 sample scenarios & Demo Mode option)
- `/analysis/:id` — Split-view Evidence Comparison, Vague Terms, Missing Decisions, Clarification Questions, Deliverables Checklist & Scope Risks
- `/brief/:id` — Editable 14-section Project Brief with autosave, clipboard copy, print layout & PDF export
- `/history` — Saved Analyses History (open, rename, delete)
- `/settings` — Workspace preferences, theme, and backend health / Gemini API status

### Key API Endpoints

- `GET /api/health` — Backend health, database status, and Gemini configuration check
- `POST /api/analyze` — Analyze project request (Gemini two-stage pipeline or explicit deterministic `demo_mode`)
- `POST /api/brief/generate` — Regenerate structured 14-section brief
- `PUT /api/brief/{brief_id}` — Save edited brief sections
- `POST /api/questions/generate` — Generate prioritized clarification questions
- `POST /api/export/pdf` — Export branded draft PDF document
- `GET /api/history`, `GET /api/history/{id}`, `PATCH /api/history/{id}`, `PUT /api/history/{id}/deliverables`, `DELETE /api/history/{id}`

---

## Local Development

### 1. Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env` and set your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
FRONTEND_ORIGIN=http://localhost:5173
DATABASE_URL=sqlite:///./briefready.db
```

Start the FastAPI server:

```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Swagger API documentation is available at `http://localhost:8000/docs`.

> **Demo Mode (No API Key):** If `GEMINI_API_KEY` is not set, live AI requests return a clear `503 API_KEY_MISSING` message, and you can toggle **Use Demo Mode** in the UI to run the clearly labeled deterministic evidence-backed analyzer.

### 2. Frontend Setup

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

### Backend Tests & Quality Evaluation

```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
.\.venv\Scripts\python.exe -m tests.eval_dataset
```

### Frontend Tests & Production Build

```powershell
cd frontend
npm test
npm run build
```

---

## Production Deployment

### Frontend (Vercel)

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://your-render-api.onrender.com`
- `frontend/vercel.json` handles SPA route fallback to `/index.html`.

### Backend (Render)

- Use `backend/render.yaml` or configure a Python Web Service:
  - Root directory: `backend`
  - Build command: `pip install -r requirements.txt`
  - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
  - Health check path: `/api/health`
  - Environment variables: `GEMINI_API_KEY`, `GEMINI_MODEL`, `FRONTEND_ORIGIN` (set to your Vercel URL), and `DATABASE_URL` (SQLite or Render PostgreSQL).


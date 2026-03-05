<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run the app locally (No Gemini / Offline ML)

This project runs a Vite + React frontend and a FastAPI backend that generates persona-based replies using a **local ML model** (no Gemini API).

## Prerequisites

- Node.js (for the frontend)
- Python 3.10+ (for the backend)

## Backend (FastAPI)

From the project root:

```bash
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --port 8000
```

## Frontend (Vite)

In another terminal:

```bash
npm install
npm run dev
```

If your backend is not on `http://127.0.0.1:8000`, change `VITE_API_BASE_URL` in `.env.local`.

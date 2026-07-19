# AcademicX

A Student Academic Dashboard with an AI-powered Question Paper Generator.

- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** SQLite (file-based, zero setup) via `better-sqlite3`
- **AI:** Gemini API (default) or OpenAI API for question paper generation

## Project structure

```
academicx/
├── backend/
│   ├── db/
│   │   ├── database.js      # SQLite connection + schema
│   │   └── seed.js          # Sample data seeder
│   ├── middleware/
│   │   └── auth.js          # JWT auth middleware
│   ├── routes/
│   │   ├── auth.js          # /api/auth/login
│   │   ├── student.js       # /api/student/*
│   │   └── faculty.js       # /api/faculty/generate-questions
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js     # Axios instance + session helpers
    │   ├── components/       # Navbar, AttendanceChart
    │   ├── pages/            # Login, StudentDashboard, FacultyDashboard
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── .env.example
```

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

- `JWT_SECRET` — any long random string.
- `AI_PROVIDER` — `gemini` (default) or `openai`.
- `GEMINI_API_KEY` — get one free at https://aistudio.google.com/app/apikey
- (or) `OPENAI_API_KEY` — from https://platform.openai.com/api-keys
- `CLIENT_ORIGIN` — your frontend URL (defaults to `http://localhost:5173`)

Seed the database with demo student/faculty data:

```bash
npm run seed
```

This creates `backend/db/academicx.db` and prints the demo logins:

- **Student:** `student1` / `student123` (also `student2` / `student123`)
- **Faculty:** `faculty1` / `faculty123`

Start the API:

```bash
npm run dev
```

The backend runs on `http://localhost:5000` by default. Check `http://localhost:5000/api/health`.

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env
```

`VITE_API_URL` should point at your backend, e.g. `http://localhost:5000/api`.

```bash
npm run dev
```

Open `http://localhost:5173`.

## 3. Using the app

- Go to the login screen, pick **Student** or **Faculty**, and use the demo credentials above (buttons are provided to auto-fill them).
- **Student:** view attendance (with a bar chart), assignments, and Series/Main exam marks — all pulled from SQLite.
- **Faculty:** paste or upload syllabus text, pick a difficulty and number of questions, click **Generate**, and download the result as a PDF.

## 4. Deployment

### Backend on Render

1. Push this repo to GitHub.
2. On Render: **New → Web Service**, connect the repo, set root directory to `backend`.
3. Build command: `npm install`. Start command: `npm run seed && npm start` (seeds on first deploy — remove `npm run seed &&` after the first successful deploy so it doesn't reset your data on every redeploy).
4. Add environment variables from `.env.example` in Render's dashboard (`JWT_SECRET`, `AI_PROVIDER`, `GEMINI_API_KEY`, `CLIENT_ORIGIN` = your Vercel URL, etc).

> Note: Render's free-tier filesystem is ephemeral on redeploys, so the SQLite file will reset when the service restarts/redeploys. That's fine for a demo; for persistence, use a Render Disk or migrate to a managed database (e.g. Postgres) later.

### Frontend on Vercel

1. On Vercel: **New Project**, import the repo, set root directory to `frontend`.
2. Framework preset: Vite.
3. Add environment variable `VITE_API_URL` = your Render backend URL + `/api` (e.g. `https://academicx-backend.onrender.com/api`).
4. Deploy.

## Security note

This is a prototype. Passwords are stored and compared in plain text in the seed data and login route, and auth is a simple JWT with no refresh flow. Don't reuse this pattern for a system handling real student data — add password hashing (bcrypt), HTTPS-only cookies or a refresh-token flow, and rate limiting before any real deployment.

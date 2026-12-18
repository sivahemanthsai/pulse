# PulseTask AI — Smart Task-Driven Attendance & Academic Analytics PWA

An installable, full-stack Progressive Web App (PWA) that replaces manual roll-calls with **task-verified attendance**, **predictive risk analytics**, **AI submission evaluation**, and a **context-aware AI copilot** for students and faculty.

## Key Features
- **Task-Verified Attendance**: Student submissions automatically record verified attendance (`Present` or `Late` vs deadline), with faculty manual overrides (`Present`, `Late`, `Excused`, `Absent`).
- **Context-Aware AI Copilot Chatbot**: Floating & drawer AI assistant grounded in live student/faculty metrics — answers attendance projections, priority study plans, at-risk student alerts, and announcement drafts.
  - Works out of the box at **$0 cost** with the built-in PulseTask Smart AI Engine, and optionally connects to **Groq (`GROQ_API_KEY`)** or **Google Gemini (`GEMINI_API_KEY`)** free tiers.
- **AI Submission Analyzer & Pre-Submit Coach**: Evaluates draft/final solutions for rubric keyword alignment, technical depth, and peer similarity (`0–100` score + constructive feedback).
- **AI Task & Rubric Generator**: Generates structured problem statements and weighted rubrics from a short topic prompt.
- **Predictive Analytics & Visualizations**:
  - Attendance Rate radial gauges, task-by-task attendance vs AI score bar charts, and status donut charts.
  - Student Attendance Risk Matrix (`Safe >= 85%`, `Watch 75–84%`, `At Risk < 75%`) + submission streaks.
  - Interactive **"What-If" Attendance Simulator** for students.
- **Excel Reports**: Download per-task attendance `.xlsx` or a multi-sheet full class attendance report.
- **Offline-Ready PWA**: Installable manifest (`logo192.png`, `logo512.png`, `favicon.svg`), Dark/Light theme toggle, and `sw.js` caching.

## Project Structure
- `attendence-frontend/` — React 18, MUI v6, Redux Toolkit, custom SVG analytics, PWA service worker.
- `attendence-backend/` — Express API, dual-mode data store (Live MySQL + automatic Interactive Demo Store fallback), AI Engine, Excel export.
- `database/schema.sql` — Complete MySQL 8+ / TiDB / Aiven schema, views, and realistic seed data.
- `database/schema.postgres.sql` — PostgreSQL schema & seed data for Neon / Supabase / Vercel Postgres.
- `api/index.js` & `vercel.json` — Vercel full-stack serverless deployment.
- `netlify/functions/api.js` & `netlify.toml` — Netlify full-stack serverless deployment.

## Demo Credentials
All seeded accounts use password **`demo123`** (or use the **One-Click Demo Student / Demo Faculty** buttons on `/login`):
- **Faculty**: `faculty@pulsetask.edu` / `demo123`
- **Student**: `student@pulsetask.edu` / `demo123`

## Local Development
1. **Import Database (Optional — app runs in Interactive Demo Mode automatically if MySQL is not configured)**:
   ```sql
   SOURCE database/schema.sql;
   ```
2. **Configure Backend**: Copy `.env.example` to `attendence-backend/.env` and set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=task_attendance`, `JWT_SECRET`.
3. **Run Backend & Frontend**:
   ```bash
   # Terminal 1
   cd attendence-backend && npm start

   # Terminal 2
   cd attendence-frontend && npm start
   ```

## Deploy to Vercel or Netlify
- **Vercel**: Import this repository directly — `vercel.json` builds `attendence-frontend/build` and routes `/api/*` to `api/index.js`.
- **Netlify**: Connect this repository — `netlify.toml` builds `attendence-frontend/build` and routes `/api/*` to `netlify/functions/api.js`.
- *(Optional)* Add `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true` (e.g., TiDB Cloud / Aiven free MySQL) and/or `GROQ_API_KEY` / `GEMINI_API_KEY` in your Vercel/Netlify environment variables. Without any env vars, the app still runs live in **Interactive Demo Mode**!

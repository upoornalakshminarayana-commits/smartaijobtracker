# 🤖 Smart AI Job Tracker
### Production-Grade AI-Powered Career Intelligence Platform

[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://typescriptlang.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com)
[![Ollama](https://img.shields.io/badge/Ollama-Local--LLM-white?style=flat-square&logo=ollama)](https://ollama.com)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-FF6A00?style=flat-square&logo=firebase)](https://firebase.google.com)

---

## 📋 Project Overview

A full-stack SaaS application that helps job seekers track applications, analyze resumes with AI, generate interview questions, and receive personalized career insights.

---

## 🏗️ Architecture

```
job8.5/
├── frontend/                   # React 19 + TypeScript + Vite
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Layout.tsx      # App shell layout
│   │   │   ├── Sidebar.tsx     # Collapsible navigation
│   │   │   └── ProtectedRoute.tsx
│   │   ├── pages/              # All application pages
│   │   │   ├── LoginPage.tsx   # Auth with Google + Email
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ApplicationsPage.tsx
│   │   │   ├── KanbanPage.tsx  # Drag-and-drop board
│   │   │   ├── AnalyticsPage.tsx
│   │   │   ├── AIToolsPage.tsx # 6 AI tools
│   │   │   ├── ProfilePage.tsx
│   │   │   └── SettingsPage.tsx
│   │   ├── contexts/           # React contexts
│   │   │   └── AuthContext.tsx # Firebase auth
│   │   ├── store/              # Zustand global state
│   │   │   └── appStore.ts
│   │   ├── services/           # API service layer
│   │   │   └── api.ts
│   │   └── config/
│   │       └── firebase.ts
│   └── vercel.json             # Vercel deployment config
│
└── backend/                    # FastAPI Python
    ├── main.py                 # App entry point
    ├── ai/                     # AI service modules
    │   ├── resume_analyzer.py  # Resume analysis + job match
    │   ├── interview_generator.py
    │   └── email_generator.py  # Follow-up + career insights
    ├── api/                    # API route handlers
    │   └── ai_routes.py        # All /ai/* endpoints
    ├── schemas/                # Pydantic models
    │   └── ai_schemas.py
    ├── database/               # DB models and schema
    │   ├── models.py           # SQLAlchemy models
    │   └── schema.sql          # PostgreSQL schema
    ├── requirements.txt
    └── Procfile                # Render deployment
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Firebase project
- Ollama (running locally)

### 1. Frontend Setup

```bash
cd frontend

# Install dependencies (already done if you ran create-vite)
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your Firebase config
# VITE_FIREBASE_API_KEY=...
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
# → http://localhost:5173
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate      # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env with your API keys:
# OLLAMA_BASE_URL=http://localhost:11434/v1
# OLLAMA_MODEL=llama3.2
# DATABASE_URL=postgresql://...  (or leave for SQLite)

# Start server
python main.py
# → http://localhost:8000
# → Docs: http://localhost:8000/docs
```

---

## 🔑 Configuration Guide

### Firebase Setup (Required for Auth)
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Sign-in methods → Google + Email/Password
4. Go to Project Settings → Your apps → Web app → Copy config
5. Paste values into `frontend/.env`

### Ollama Setup (Required for AI features)
1. Install [Ollama](https://ollama.com/)
2. Run `ollama serve`
3. Pull a model: `ollama pull llama3.2`
4. Add to `backend/.env`: `OLLAMA_MODEL=llama3.2`

### Database Setup
- **Development**: SQLite (automatic, no setup needed)
- **Production**: PostgreSQL
  - Use [Supabase](https://supabase.com) or [Neon](https://neon.tech) (free tier)
  - Run `backend/database/schema.sql` to create tables
  - Set `DATABASE_URL` in `.env`

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build

# Deploy with Vercel CLI
npx vercel --prod
```
Or connect your GitHub repo to [Vercel](https://vercel.com) for auto-deploy.

**Environment Variables on Vercel:**
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_API_URL` → your Render backend URL

### Backend → Render
1. Push to GitHub
2. Create new Web Service on [Render](https://render.com)
3. Set root directory: `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `OPENAI_API_KEY`
   - `DATABASE_URL`
   - `CORS_ORIGINS` → your Vercel frontend URL

---

## 🤖 AI Features

| Tool | Endpoint | Description |
|------|----------|-------------|
| Resume Analyzer | `POST /ai/resume-analysis` | Skills, weaknesses, ATS score |
| Job Matcher | `POST /ai/job-match` | Match % + missing skills |
| Bullet Improver | `POST /ai/improve-bullet` | STAR-method bullet rewrite |
| Interview Generator | `POST /ai/interview-questions` | Technical + behavioral + HR |
| Follow-up Email | `POST /ai/followup-email` | Professional email templates |
| Career Insights | `POST /ai/career-insights` | Data-driven career advice |

---

## 📱 Application Features

- **Dashboard** — Stats, recent applications, quick actions
- **Applications** — CRUD with search, filter, sort by status
- **Kanban Board** — Drag-and-drop status management
- **Analytics** — Charts: monthly trend, status pie, company bar
- **AI Tools** — All 6 AI tools with result history
- **Profile** — User info, AI analysis history
- **Settings** — Data export, preferences

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, TailwindCSS v4 |
| State | Zustand (with localStorage persistence) |
| Routing | React Router v6 |
| Animation | Framer Motion |
| Drag & Drop | @dnd-kit/core |
| Charts | Recharts |
| Auth | Firebase Authentication |
| Backend | FastAPI (Python 3.11+) |
| AI | Ollama (Local LLM) |
| Database | PostgreSQL / SQLite |
| ORM | SQLAlchemy |
| Validation | Pydantic v2 |

---

## 🛡️ Security Notes

- Never commit `.env` files
- Use HTTPS in production
- Set strict `CORS_ORIGINS` (remove wildcard `*`)
- Rotate OpenAI API keys regularly
- Firebase security rules should be configured

---

## 📄 License

MIT License — Free to use and modify for your career journey 🚀

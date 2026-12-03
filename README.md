# SkillBridge — Academia–Industry Convergence & Career Readiness Portal

**SkillBridge** is a full-stack, single-institution web platform connecting **Students**, **Corporate Hiring Partners**, **Academic Faculty (Academicians)**, and **College Placement Administration (TPO)** inside a unified workspace. Built for **Sagar Institute Of Science & Technology (SISTec)** as a **TypeScript + Node.js/Express + React + PostgreSQL (Prisma)** modular monolith, it bridges verified technical competencies with industry opportunities through deterministic assessment scoring, live placement readiness tracking, consent-controlled document sharing, and safe advisory AI tooling.

---

## Table of Contents

* [Platform Screenshots](#platform-screenshots)
1. [Core Platform Lifecycle](#1-core-platform-lifecycle)
2. [Role Portals & Implemented Capabilities](#2-role-portals--implemented-capabilities)
3. [AI Services Architecture (4 Advisory Pillars)](#3-ai-services-architecture-4-advisory-pillars)
4. [Tech Stack](#4-tech-stack)
5. [Project Structure](#5-project-structure)
6. [Prerequisites](#6-prerequisites)
7. [Step-by-Step Local Setup Guide](#7-step-by-step-local-setup-guide)
8. [Environment Variables Reference](#8-environment-variables-reference)
9. [Seeded Demo Accounts](#9-seeded-demo-accounts)
10. [Testing, Verification & Clean Build](#10-testing-verification--clean-build)
11. [Production Deployment, Backup & Restore](#11-production-deployment-backup--restore)
12. [Documentation Index](#12-documentation-index)

---

## 1. Core Platform Lifecycle

SkillBridge aligns student learning and campus recruitment around four continuous stages:

1. **Assess** — Timed, zero-penalty MCQ skill diagnostics across role benchmarks (Full-Stack, Cloud & DevOps, AI/ML, Backend) and modular CS tracks (CS Core, React, Node.js, etc.), graded deterministically server-side.
2. **Analyze** — Automatic calculation of per-skill benchmark gaps and a normalized **Placement Readiness Index (0–100%)** synced across Student, Faculty, and Admin views.
3. **Learn** — Personalized remediation modules mapped to weak skills, 3-stage AI roadmap sequencing, and a 24x7 multimodal **AI Career Assistant**.
4. **Match** — Explainable skill-fit matching for approved campus internships/jobs, consent-governed document sharing, and end-to-end interview pipeline tracking.

---

## 2. Role Portals & Implemented Capabilities

| Role | Workspace Screens | Key Capabilities |
|---|---|---|
| **Student** | `S01`–`S12` | Profile & portfolio setup, 9 diagnostic skill tracks, instant scorecards & solution notes, live Placement Readiness breakdown, curated learning roadmap, AI Career Assistant (with code screenshot upload), campus job discovery & consent-controlled applications. |
| **Company / Recruiter** | `C01`–`C09` | Verified partner profile, job & internship authoring, applicant screening directory sorted by skill match, candidate dossiers, interview scheduling, and pipeline stage updates. |
| **Academician / Faculty** | `A01`–`A08` | Advisee cohort monitoring, student progress & skill profiles, project milestone review/endorsement, industry collaboration EOIs, and mentoring feedback logs. |
| **College Admin / TPO** | `AD01`–`AD08` | Executive institutional dashboard, user & partner company approval (`AD03`), opportunity governance (`AD04`), application ledger (`AD05`), **Human-in-the-Loop AI Question Drafting & Review Queue**, and institutional cohort analytics (`AD06`). |

---

## Platform Screenshots

| Landing Page (`G01`) | Account Access Hub (`G02`) |
|---|---|
| ![SkillBridge Landing Page](docs/screenshots/01-landing-page.jpg) | ![Account Access Hub Login](docs/screenshots/02-login-hub.png) |

| Student Dashboard (`S01`) | Diagnostic Results (`S06`) |
|---|---|
| ![Student Placement Readiness Dashboard](docs/screenshots/03-student-dashboard.jpg) | ![Diagnostic Assessment Results](docs/screenshots/04-assessment-results.jpg) |

| AI Career Assistant (`S12`) | Company Recruiter Portal (`C01`) |
|---|---|
| ![Live Grounded Gemini AI Career Assistant](docs/screenshots/05-ai-career-assistant.png) | ![Company Recruitment Dashboard](docs/screenshots/06-company-dashboard.jpg) |

| Academician Portal (`A01`) | College Admin / TPO Portal (`AD01`) |
|---|---|
| ![Academician Advisee Portal](docs/screenshots/07-academician-dashboard.jpg) | ![College Admin Governance Portal](docs/screenshots/08-admin-dashboard.jpg) |

---

## 3. AI Services Architecture (4 Advisory Pillars)

All AI features run strictly **server-side** via `AIService` (`server/src/services/ai.service.ts`) backed by the **Google Gemini API** (with automatic fallback to deterministic advisory templates when `GEMINI_API_KEY` is omitted or rate-limited):

1. **Multimodal AI Career Assistant (`POST /api/v1/ai/career-chat`)** — Context-aware chat grounded in the student's PostgreSQL profile, target role, and skill scores, supporting English/Hinglish/Hindi responses and code/diagram image uploads (`S12`).
2. **AI Skill-Gap Explanations (`POST /api/v1/ai/skill-gap-analysis`)** — Explains why an assessed deficit matters for the student's target career role and suggests next steps (`S06`).
3. **AI 3-Stage Learning Roadmap Sequence (`GET /api/v1/ai/roadmap-guidance`)** — Synthesizes weak skills (`< 75%`) with active learning catalogue modules into a Foundation → Applied Hands-on → Deployment plan (`S07`).
4. **Human-in-the-Loop Question Drafting (`POST /api/v1/ai/draft-question`, `PATCH /api/v1/ai/questions/:id/review`)** — Lets College Admins draft MCQs mapped to diagnostic tracks in `DRAFT_PENDING_REVIEW` status; questions become visible to students **only** after explicit Admin approval (`AD05`).

---

## 4. Tech Stack

* **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router v6, Lucide React
* **Backend:** Node.js, Express 4, TypeScript (`tsx` in dev, `tsc` for production), Zod validation
* **Database & ORM:** PostgreSQL 15+ (local or Neon Cloud), Prisma ORM (`@prisma/client`)
* **Authentication & Security:** JWT access tokens (short-lived, in-memory client store) + HttpOnly refresh token cookies, `bcryptjs` password hashing, `helmet`, strict RBAC (`requireRole`) & ownership/consent checks
* **External Integrations (Optional with Safe Demo Fallbacks):** Google Gemini REST API, Cloudinary signed document delivery, Nodemailer SMTP

---

## 5. Project Structure

```text
Skill Bridge/
├── client/                         # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── api/                    # Fetch wrapper with silent JWT refresh
│   │   ├── components/             # Navbar, Footer, ProtectedRoute, Admin AI Drafter
│   │   ├── context/                # AuthContext
│   │   ├── data/                   # Client stores synced with PostgreSQL APIs
│   │   └── pages/
│   │       ├── auth/               # G01 Landing Page – G09 Registration & Recovery
│   │       ├── student/            # S01–S12 Student Portal
│   │       ├── company/            # C01–C09 Recruiter Portal
│   │       ├── academician/        # A01–A08 Faculty Portal
│   │       └── admin/              # AD01–AD08 College Admin & TPO Portal
│   └── vite.config.ts              # Dev server (:5173) & /api proxy to :5000
├── server/                         # Express Modular Monolith API
│   ├── prisma/
│   │   ├── schema.prisma           # 26+ relational models & enums
│   │   ├── seed.ts                 # Institutional master seed (college, users, opps, attempts)
│   │   └── seed_phase2.ts          # Skills, roles, question bank, learning resources seed
│   ├── src/
│   │   ├── config/                 # Zod env validation & Prisma singleton
│   │   ├── middleware/             # JWT auth, RBAC role guard, global error handler
│   │   ├── modules/                # auth, health, skills, assessments, student,
│   │   │                           # opportunities, applications, company, documents, ai
│   │   ├── services/               # AIService, EmailService, CloudinaryService
│   │   └── scripts/                # Verification, sync & Phase 7 security test suite
│   └── .env.example                # Environment template
├── scripts/
│   ├── backup-db.sh                # Automated pg_dump snapshot with 30-day retention
│   └── test-restore.sh             # Isolated database restore & row-parity verification
├── nginx/
│   └── skillbridge.conf.example    # Production Nginx reverse proxy template
├── ecosystem.config.cjs            # PM2 cluster process configuration
├── docs/                           # Architecture, API plan, ER model & phase specs
├── DEMO_GUIDE.md                   # Step-by-step live walkthrough & viva guide
└── package.json                    # npm workspaces root (client + server)
```

---

## 6. Prerequisites

Ensure the following tools are installed before setting up the project locally:

* **Node.js** `>= 18.x` (tested on Node v20/v22)
* **npm** `>= 9.x`
* **PostgreSQL** `15+` (either a local PostgreSQL instance or a managed connection string such as [Neon](https://neon.tech))
* **Git** (optional if downloading ZIP)

---

## 7. Step-by-Step Local Setup Guide

### Step 1: Clone the Repository & Install Dependencies

```bash
git clone <your-repository-url>
cd "Skill Bridge"
npm install
```

> Root `package.json` uses **npm workspaces** (`client` and `server`), so running `npm install` at the root installs dependencies for both frontend and backend.

### Step 2: Configure Environment Variables

Copy the server environment template and fill in your PostgreSQL connection string and secrets:

```bash
cp server/.env.example server/.env
```

*(On Windows PowerShell: `Copy-Item server/.env.example server/.env`)*

Open `server/.env` and ensure `DATABASE_URL` points to your PostgreSQL database, and `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `COOKIE_SECRET` are each at least **32 characters**. Leave `GEMINI_API_KEY`, `SMTP_*`, and `CLOUDINARY_*` blank if you want to run immediately in safe local demo/fallback mode.

### Step 3: Generate Prisma Client, Push Schema & Seed the Database

Run the following commands from the **project root**:

```bash
# 1. Generate Prisma Client
npm --prefix server run prisma:generate

# 2. Create all database tables from schema.prisma
npx --prefix server prisma db push

# 3. Seed skills, career roles, question bank, and learning resources
npx --prefix server tsx prisma/seed_phase2.ts

# 4. Seed college, departments, demo users, opportunities, and baseline attempts
npm --prefix server run prisma:seed

# 5. Synchronize assessment question counts across all tracks
npx --prefix server tsx src/scripts/sync_assessments.ts
```

### Step 4: Start the Application (Development Mode)

Run both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently from the root folder:

```bash
npm run dev
```

Open **`http://localhost:5173`** in your browser. Vite automatically proxies all `/api/*` requests to `http://localhost:5000`.

---

## 8. Environment Variables Reference

Configured in `server/.env` (validated at startup by `server/src/config/env.ts`):

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `5000` | Express API server port |
| `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
| `APP_FRONTEND_URL` | No | `http://localhost:5173` | Allowed CORS origin for frontend |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection URI |
| `JWT_ACCESS_SECRET` | **Yes** | — | Min 32-char secret for short-lived access JWTs |
| `JWT_REFRESH_SECRET` | **Yes** | — | Min 32-char secret for HttpOnly refresh JWTs |
| `COOKIE_SECRET` | **Yes** | — | Min 32-char cookie signing secret |
| `GEMINI_API_KEY` | No | — | Google Gemini API key (falls back cleanly if unset) |
| `GEMINI_MODEL` | No | `gemini-3.5-flash` | Primary Gemini model (`gemini-3.5-flash-lite` fallback) |
| `SMTP_HOST` / `USER` / `PASS` | No | — | SMTP credentials for verification/reset emails (logs link to console in dev if unset) |
| `CLOUDINARY_*` | No | — | Cloudinary credentials for private signed document uploads |

---

## 9. Seeded Demo Accounts

All seeded accounts below are pre-verified and active after running the seed scripts (see `DEMO_GUIDE.md` for full walkthrough steps):

| Role | Email | Password | Portal Route |
|---|---|---|---|
| **Student** | `shikhaa.nagar@apex.edu` | `Student@2026!` | `/student/dashboard` |
| **Company (InnoTech)** | `priya.nair@innotech.io` | `Recruiter@2026!` | `/company/dashboard` |
| **Company (DataScale)** | `sarah.jenkins@datascalesystems.io` | `Recruiter@2026!` | `/company/dashboard` |
| **Faculty (Academician)** | `r.chandra@niet.edu` | `Faculty@2026!` | `/academician/dashboard` |
| **College Admin (TPO)** | `admin@niet.edu` | `Admin@SkillBridge2026!` | `/admin/dashboard` |

> Also available on the **Landing Page Access Hub (`G01`)** and **Sign-In Page (`G02`)** via one-click preset buttons.

---

## 10. Testing, Verification & Clean Build

### Production TypeScript & Bundle Build

Compiles both backend (`tsc`) and frontend (`tsc && vite build`) with zero TypeScript errors:

```bash
npm run build
```

### Phase 7 Automated Hardening & Security Suite

Starts the Express app on an ephemeral port against your database and executes 10 live checks covering public health probes, `401` unauthenticated/invalid-token guards, `403` cross-role & cross-company isolation, consent-required document checks, assessment answer-key sanitization, unapproved AI draft exclusion, and AI Gateway resilience:

```bash
npm test
```

---

## 11. Production Deployment, Backup & Restore

### Single-Instance Production Run (PM2 + Nginx)

1. Build both workspaces: `npm run build`
2. Configure `server/.env` with `NODE_ENV=production`, strong 32+ char secrets, and managed PostgreSQL URL.
3. Start the API cluster with PM2:
   ```bash
   pm2 start ecosystem.config.cjs
   ```
4. Serve `client/dist` and proxy `/api/v1/` using [`nginx/skillbridge.conf.example`](nginx/skillbridge.conf.example).

### Database Backup & Isolated Restore Verification

Requires PostgreSQL client binaries (`pg_dump`, `pg_restore`, `psql`) on Linux/macOS/WSL:

```bash
# Create compressed snapshot with SHA-256 checksum and 30-day retention pruning
chmod +x scripts/backup-db.sh scripts/test-restore.sh
./scripts/backup-db.sh ./backups

# Verify backup integrity by restoring into a temporary isolated DB and checking table parity
./scripts/test-restore.sh
```

---

## 12. Documentation Index

* [`DEMO_GUIDE.md`](DEMO_GUIDE.md) — Role-by-role presentation & acceptance scenario walkthrough
* [`docs/implementation/implementation-phases.md`](docs/implementation/implementation-phases.md) — Phase 0–7 build plan & exit criteria
* [`docs/implementation/architecture.md`](docs/implementation/architecture.md) — Modular monolith design & scaling stages
* [`docs/implementation/api-plan.md`](docs/implementation/api-plan.md) — REST API contracts & RBAC matrix
* [`docs/implementation/data-model.md`](docs/implementation/data-model.md) — Relational database schema documentation

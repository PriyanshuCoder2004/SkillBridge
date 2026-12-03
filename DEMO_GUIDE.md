# SkillBridge — Demo & Acceptance Walkthrough Guide

This guide provides step-by-step instructions to demonstrate all four SkillBridge portals (**Student**, **Company**, **Academician**, and **College Admin**) along with the end-to-end Phase 1–7 acceptance workflow.

---

## 1. Quick Start Before Demo

1. Ensure `server/.env` is configured and database is seeded (`README.md` Steps 1–3).
2. Run both servers:
   ```bash
   npm run dev
   ```
3. Open **`http://localhost:5173`** in Chrome/Edge.
4. Notice the **Landing Page (`G01`)**:
   * Top header links (**Assess**, **Analyze**, **Learn**, **Match**) smoothly highlight the corresponding stage of the platform lifecycle.
   * Section 5 displays live PostgreSQL aggregate metrics fetched from `GET /api/v1/health/stats`.

---

## 2. Verified Seeded Accounts

| Portal | Email | Password |
|---|---|---|
| **Student** | `shikhaa.nagar@apex.edu` | `Student@2026!` |
| **Student (Alt)** | `aarav.patel@apex.edu` | `Student@2026!` |
| **Company (InnoTech)** | `priya.nair@innotech.io` | `Recruiter@2026!` |
| **Company (DataScale)** | `sarah.jenkins@datascalesystems.io` | `Recruiter@2026!` |
| **Academician (Faculty)** | `r.chandra@niet.edu` | `Faculty@2026!` |
| **Academician (Alt)** | `priyanshu@gmail.com` | `Priyanshu@2004` |
| **College Admin (TPO)** | `admin@niet.edu` | `Admin@SkillBridge2026!` |

---

## 3. Complete 10-Step End-to-End Demo Walkthrough

1. **Public Gateway & Sign-In (`G01` / `G02`):**
   * On the Landing Page Account Access Hub (or `/login`), select **Student** and sign in as `shikhaa.nagar@apex.edu`.
2. **Student Dashboard (`S01`):**
   * Review **Placement Readiness Index**, **Active Skill Gaps**, **Take Skill Assessment** quick card, and **Diagnostic Assessment Activity** ledger.
3. **Diagnostic Skill Assessment (`S04` → `S05` → `S06`):**
   * Click **Take Skill Assessment** → select a diagnostic track (e.g., *Cloud Architecture, Docker & DevOps* or *CS Core*).
   * Complete & submit the MCQ test. Verify deterministic grading, per-skill breakdown, and solution explanations on `S06`.
   * Return to `/student/dashboard` and observe the newly completed module score, updated average, and recalculated **Placement Readiness**.
4. **AI Skill-Gap Explanation & Personalized Roadmap (`S06` / `S07`):**
   * On `S06`, click **AI Gap Explanation** on any skill below benchmark.
   * Navigate to `/student/roadmap` (`S07`) and click **Generate AI Sequence** to compile a 3-stage study plan.
5. **Multimodal AI Career Assistant (`S12`):**
   * Click the **Launch AI Assistant** card on Dashboard (or **AI Assistant** in Navbar).
   * Ask a question in English or Hinglish (optionally attach a code screenshot) and observe profile-grounded guidance.
6. **Student Opportunity Discovery & Consent-Controlled Application (`S08`–`S11`):**
   * Open `/student/opportunities`, inspect skill-fit indicators on an approved role, grant disclosure consent in `S10`, and submit an application. Track status in `/student/applications`.
7. **Recruiter Screening & Interview Scheduling (`C01`–`C09`):**
   * Sign out and sign in as **Company** (`sarah.jenkins@datascalesystems.io` / `Recruiter@2026!`).
   * Review company postings, open applicants sorted by match score, inspect candidate skill dossier (`C07`), shortlist, and schedule an interview (`C08`).
8. **Faculty / Academician Oversight (`A01`–`A08`):**
   * Sign in as **Faculty** (`r.chandra@niet.edu` / `Faculty@2026!`).
   * Monitor advisee readiness cohorts (`A03`), review and endorse student project milestones (`A05`), and record mentoring feedback (`A08`).
9. **College Admin Governance & AI Question Drafting (`AD01`–`AD06`):**
   * Sign in as **Admin** (`admin@niet.edu` / `Admin@SkillBridge2026!`).
   * Click **AI Question Drafter** (`/admin/applications?view=ai_question_drafter`).
   * Select a skill (e.g., *Docker & Containerization* or *Data Structures & Algorithms*), draft an AI MCQ (`DRAFT_PENDING_REVIEW`), review/edit it, and click **Approve & Publish**.
   * Observe the target assessment's `totalQuestions` count increment immediately in both the Admin matrix and Student Assessment Intro (`S04`).
10. **Automated Hardening Verification (`npm test`):**
    * Run `npm run build` and `npm test` from the repository root to verify clean TypeScript compilation and all 10 security/isolation/E2E assertions pass.

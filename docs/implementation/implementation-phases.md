# SkillBridge Implementation Phases & Build Roadmap

## Document Overview
This document defines the ordered build plan, dependencies, system design stages, and verifiable, observable exit criteria for **SkillBridge**, a single-college Academia–Industry Collaboration Portal.

### Architectural Baseline & Boundary Rules
- **Modular Monolith**: The V1 application is architected and built strictly as a modular monolith within a single Node.js/Express process and a single PostgreSQL database. In production, it may utilize PM2 worker clustering across host CPU cores, sharing an HTTP port via OS kernel load-balancing while maintaining a single unified codebase with zero inter-service network boundaries.
- **Scope Baseline**: One college with multiple academic departments; four authenticated roles (Student, Company, Academician, College Admin).
- **College Admin Provisioning**: College Admin accounts are provisioned exclusively via controlled database seeding (`prisma/seed.ts`) or administrative CLI; public Admin self-registration is strictly disabled.
- **Account Verification & Sign-In Policy**: Email verification is required across all roles. The API strictly refuses to issue JWT access tokens to unverified, pending-approval, or suspended accounts.
- **Staged Application Consent**: Phase 3 implements student consent for available profile fields (persisting disclosed fields list, consent version, and server timestamp; never granted by default). Phase 5 adds Cloudinary private storage and file-level consent grants (`DocumentConsentGrant`) with active/revoked lifecycle tracking.
- **Deferred Features**: Resume Feedback and Mock Interview Practice are formally deferred from this semester's scope.
- **Approved AI Scope**: AI assistance is strictly scoped to basic advisory features: skill-gap explanations, curated learning-roadmap guidance, conversational career guidance, and College Admin question drafting with mandatory human review before publishing.
- **Institutional Demand Data Source**: Demand metrics derive exclusively from active, approved opportunities posted on this portal by registered companies; no external scrapers or live labor-market feeds are connected.
- **Scaling & Future Growth**: Load balancing and multiple stateless API instances represent future target architecture; database sharding, table partitioning, and microservices decomposition are deferred options requiring measured operational justification and formal team approval.
- **Implementation Status Distinction**: All planning documents under `docs/` represent **Documentation prepared/reviewed**. No application code has been written; all software features and deployment stages are **PLANNED / TARGET**.

---

## 1. Implementation Roadmap & Phase Dependencies

```
Phase 0: Discovery, Scope Review & Architecture Planning [Documentation prepared/reviewed]
   │
   ▼
Phase 1: Foundation, Auth, RBAC & Configurable Email [PLANNED] (G01–G09)
   │
   ▼
Phase 2: Skills Catalogue, MCQ Assessments & Deterministic Readiness [PLANNED] (S01–S07, AD05)
   │
   ▼
Phase 3: Opportunities, Recruitment Lifecycle & Profile-Level Consent [PLANNED] (C01–C09, S08–S11, AD03–AD04)
   │
   ▼
Phase 4: Academician Portal, Collaboration Programs & Institutional Analytics [PLANNED] (A01–A08, AD01–AD02, AD06–AD08)
   │
   ▼
Phase 5: Student Portfolio & Cloudinary Document Vault with File-Level Consent [PLANNED] (S02–S03, S10, C07)
   │
   ▼
Phase 6: Approved Basic AI Career Guidance & Admin Question Drafting [PLANNED] (S12, S06/S07, AD05)
   │
   ▼
```

---

## 2. Phase-by-Phase Build Plan & Observable Exit Criteria

### Phase 0: Discovery, Scope Review & Architecture Planning
- **Status**: Documentation prepared and reviewed.
- **Goal**: Lock functional scope, screen inventory, system design diagrams, database schema, API contracts, mathematical formulas, and decision log before writing application code.
- **Deliverables**:
  - `docs/implementation/decision-package.md` (Confirmed C1–C7 and pending D1–D6 decision registers)
  - `docs/implementation/screen-map.md` (All 46 visual references mapped to roles and key actions)
  - `docs/implementation/architecture.md` (Modular monolith structure, domain modules, resilience, scaling stages)
  - `docs/implementation/data-model.md` (26 relational entities, foreign keys, constraints, audit tables)
  - `docs/implementation/api-plan.md` (14 API groups, Zod validation schemas, RBAC rules)
  - `docs/implementation/implementation-phases.md` (Revised roadmap, scaling stages, observable criteria)
  - `docs/system-design/system-design.md` (Mermaid architecture, role flows, ER model, sequence diagrams)
- **Exit Milestone**:
  - Architecture and decision log prepared; pending decisions D1–D6 clearly identified with options and recommendations for team sign-off.
  - Assumptions documented; pending decisions awaiting team approval.

---

### Phase 1: Foundation, Authentication, RBAC & Configurable Email
- **Status**: PLANNED (Target for Sprint 1).
- **Goal**: Establish project toolchain, database schema baseline, stateless JWT authentication, role guards, email verification, configurable email delivery with safe local demo fallback, public health probe, and all nine landing/auth screens.
- **Screen Coverage**: `G01` (Landing), `G02` (Login), `G03` (Role Selection), `G04` (Student Registration), `G05` (Academician Registration), `G06` (Forgot Password), `G07` (Check Email), `G08` (Set New Password), `G09` (Company Registration).
- **Backend Deliverables**:
  - Express server setup with TypeScript, security headers (Helmet), CORS, JSON body parser, Zod validation middleware.
  - Operational health check endpoint: `GET /api/v1/health` returning minimal `{ status: "ok" }` without leaking host or database versions; protected diagnostic probe `GET /api/v1/admin/system/health` for `COLLEGE_ADMIN`.
  - Baseline PostgreSQL schema via Prisma migrations for `College`, `Department`, `User`, `EmailVerificationToken`, `RefreshToken`, `PasswordResetToken`, `AuditLog`.
  - **Account Verification & Sign-In Policy Rules**:
    - **Students**: Self-register via `G04` with departmental binding (`status: ACTIVE`, `isEmailVerified: false`). Dispatches verification email. Sign-in is strictly blocked until email is verified (`POST /api/v1/auth/verify-email`).
    - **Companies**: Self-register via `G09` (`isEmailVerified: false`, `verificationStatus: PENDING_APPROVAL`). Requires both email verification AND College Admin approval in `AD03` before sign-in is unlocked.
    - **Academicians**: Register via `G05` (`isEmailVerified: false`). Account activation lifecycle is governed by Decision D3 (Pending Admin Verification vs Instant Active upon email verification).
    - **College Admin Provisioning**: Public registration for `COLLEGE_ADMIN` is strictly disabled. The primary admin account is provisioned via seed script (`prisma/seed.ts`) with `status: ACTIVE`, `isEmailVerified: true`.
    - **Sign-In Enforcement**: `POST /api/v1/auth/login` validates password hash and strictly denies JWT token generation to unverified, pending-approval, or suspended accounts with descriptive HTTP `403 Forbidden` errors.
  - **Configurable Email Provider & Safe Token Handling**:
    - Pluggable email interface (`EmailService`) supporting live SMTP / Resend delivery for email verification tokens and password recovery tokens.
    - Token lifecycle: 24-hour expiration for verification tokens, 15-minute expiration for password reset tokens. Expired or used tokens return HTTP `400 Bad Request` (`code: "TOKEN_EXPIRED"`).
    - Rate-limited resend endpoint: `POST /api/v1/auth/resend-verification`.
    - **Production Security Rule**: Reset tokens, verification tokens, reset URLs, passwords, and sensitive email payloads are **never** logged to server logs or included in HTTP responses in production or staging environments.
    - **Local Development Demo Mode**: When `process.env.NODE_ENV === 'development'` and email credentials are not configured, the service logs a visibly labelled message to the terminal console only:
      `[LOCAL DEV ONLY - DEMO MODE: Email Not Configured] Password reset URL: http://localhost:5173/reset-password?token=<token>`.
- **Frontend Deliverables**:
  - Vite + React 18 + Tailwind CSS scaffolding with responsive mobile/desktop layout shells.
  - Role-based route guards (`<ProtectedRoute allowedRoles={[...]} />`).
  - Auth views (G01–G09) with accessible form validation, email verification screens, and error toast notifications.
  - Public landing page (`G01`) displaying real database metrics or clearly marked sample demo data.
- **Observable Exit Criteria**:
  - `GET /api/v1/health` returns HTTP 200 with `{ status: "ok" }`.
  - Student, Academician, and Company registration forms persist valid records to PostgreSQL and generate corresponding `EmailVerificationToken` records.
  - An unverified student attempting to log in receives HTTP `403 Forbidden` (`code: "EMAIL_NOT_VERIFIED"`). Submitting a valid token to `POST /api/v1/auth/verify-email` sets `isEmailVerified = true` and unlocks login.
  - Pre-seeded College Admin can log in at `G02` and obtain valid JWT tokens; public attempts to register as `COLLEGE_ADMIN` return HTTP `400 Bad Request`.
  - Requesting password reset at `G06` dispatches email if SMTP is configured; in local dev without SMTP, logs a visibly tagged `[LOCAL DEV ONLY]` URL to the console; consuming the token at `G08` updates the password hash and invalidates prior refresh tokens.
  - Production builds emit zero tokens, passwords, or reset URLs in console logs or API payloads.
  - Route guards restrict each role strictly to their permitted pages; unauthenticated access redirects to `G02`.

---

### Phase 2: Skills Catalogue, MCQ Assessments & Deterministic Readiness
- **Status**: PLANNED (Target for Sprint 2).
- **Goal**: Implement institutional skills taxonomy, role requirements, MCQ question bank, student assessment runner, deterministic scoring engine, skill-gap calculation, placement-readiness gauge with neutral advisory milestone bands, and curated learning catalogue.
- **Screen Coverage**: `S01` (Student Dashboard), `S02` (Profile Setup), `S03` (Student Profile), `S04` (Assessment Intro), `S05` (Assessment MCQ Runner), `S06` (Results & Skill Gaps), `S07` (Personalized Roadmap), `AD05` (Catalogue & Question Bank Admin).
- **Backend Deliverables**:
  - Prisma migrations for `SkillCategory`, `Skill`, `CareerRole`, `RoleSkillRequirement`, `Assessment`, `QuestionBank`, `AssessmentAttempt`, `QuestionResponse`, `StudentSkillScore`, `LearningResource`, `StudentLearningProgress`.
  - Seed baseline of 50+ MCQ questions across core technical skills with verified answer keys.
  - **Deterministic Scoring Engine**:
    - Evaluates student MCQ submissions against stored answer keys: $\text{Score} = (\text{Correct Answers} / \text{Total Questions}) \times 100$. AI does not grade or alter official assessment scores.
    - Upserts skill scores into `StudentSkillScore` and computes skill gaps as $\text{Benchmark Level} - \text{Student Score}$.
  - **Placement-Readiness Indicator (0–100 Normalized Formula - Pending Decision D4 Approval)**:
    - Input 1: Skill Benchmark Score ($S_{\text{skill}} \in [0, 100]$): Average proficiency percentage across required skills for target career role, or 0 if unassessed.
    - Input 2: Assessment Participation ($S_{\text{assess}} \in [0, 100]$): $(\text{Completed diagnostic tracks} / \text{Required diagnostic tracks}) \times 100$, capped at 100.
    - Input 3: Profile Completeness ($S_{\text{profile}} \in [0, 100]$): Standardized 5-item checklist score (bio: 20 pts, target role: 20 pts, department & batch: 20 pts, declared primary skills: 20 pts, CGPA/academics: 20 pts).
    - Input 4: Verified Portfolio Items ($S_{\text{port}} \in [0, 100]$): Number of faculty/admin verified projects/internships normalized: $\min(100.0, \text{Verified Items Count} \times 50.0)$, where 2 verified items yields 100 pts.
    - Formula: $\text{Readiness Indicator} = (0.50 \times S_{\text{skill}}) + (0.25 \times S_{\text{assess}}) + (0.15 \times S_{\text{profile}}) + (0.10 \times S_{\text{port}})$.
    - **Neutral Advisory Milestone Bands**: Advanced Milestone ($80–100\%$), Intermediate Milestone ($60–79\%$), Developing Milestone ($40–59\%$), Introductory Milestone ($0–39\%$).
    - Displayed with persistent advisory disclaimer: "Formative advisory metric; does not predict hiring or guarantee employment."
  - Learning catalogue endpoints mapping curated educational resources to identified student skill gaps.
- **Frontend Deliverables**:
  - Profile completion and portfolio management (S02/S03) capturing metadata (projects, links, bio, CGPA) without file uploads (decoupled to Phase 5).
  - Interactive MCQ runner (S05) with countdown timer (rules governed by Decision D6), question navigator palette, single-choice radio options, and submission modal.
  - Results dashboard (S06) with skill score progress bars, strengths, skill-gap alerts, and readiness indicator gauge with neutral milestone band.
  - Personalized learning roadmap (S07) with resource filters and completion checkboxes.
- **Observable Exit Criteria**:
  - Student completes an assessment attempt; backend validates submission against answer keys and records attempt with status `SUBMITTED`.
  - Client state never receives `correctOptionId` during active assessment attempts (verified via API payload inspection).
  - Student Dashboard (S01) and Results view (S06) display identical deterministic readiness scores and skill gaps matching manual calculations.
  - Neutral advisory milestone bands are rendered alongside the explicit hiring disclaimer.
  - Modifying a student's verified portfolio count or completing a profile section updates the readiness gauge according to the normalized formula.

---

### Phase 3: Opportunities, Recruitment Lifecycle & Profile-Level Consent
- **Status**: PLANNED (Target for Sprint 3).
- **Goal**: Implement company onboarding, job/internship listings, admin listing approval, deterministic match score with hard eligibility gating, student application with **profile-level consent**, candidate screening, interview scheduling, in-app notifications, and transactional email alerts.
- **Dependency Resolution**: Student application consent in this phase operates on **available profile fields** (academic record, CGPA, department, verified/self-reported skills, contact details). File/binary uploads and document-specific sharing grants are decoupled and deferred to Phase 5.
- **Screen Coverage**: `C01` (Company Dashboard), `C02` (Company Profile), `C03` (Opportunity Management), `C04` (Create/Edit Opportunity), `C05` (Opportunity Details), `C06` (Applicant Directory), `C07` (Candidate Review Dossier), `C08` (Interview Scheduling), `C09` (Recruitment Pipeline), `S08` (Opportunity Search), `S09` (Opportunity Details), `S10` (Application Consent Modal), `S11` (My Applications), `AD03` (Company Verification), `AD04` (Opportunity Approval).
- **Backend Deliverables**:
  - Prisma migrations for `CompanyProfile`, `Opportunity`, `OpportunityRequiredSkill`, `Application`, `ApplicationStatusHistory`, `InterviewSchedule`, `OpportunityBookmark`, `InAppNotification`.
  - **Deterministic Opportunity Match Engine with Hard Eligibility Gating (Pending Decision D5 Approval)**:
    - **Gate 1: Hard Eligibility Gate (Binary `PASS` / `FAIL`)**: Checks whether student satisfies mandatory listing constraints: student's department is in `allowedDepartments` AND student's CGPA $\ge$ `minCgpa`. If `FAIL`, the student is ineligible; application submission is blocked.
    - **Gate 2: Advisory Skill Match Score ($0–100\%$)**: Calculated across required skills using **verified assessment scores only**:
      $$\text{Skill Match Score} = \sum_{i=1}^{N} \left( w_i \times \min\left(100.0, \frac{\text{Student Assessed Skill Score}_i}{\text{Benchmark Level}_i} \times 100.0\right) \right)$$
      Where $\sum w_i = 1.0$. Self-reported skills are labeled as self-reported and do not contribute numeric proficiency to match scores. Unassessed skills default to 0.0. Serves strictly as advisory guidance; no automated hiring or rejection occurs.
  - **Role-Aware Opportunity API**: `GET /api/v1/opportunities` returns personalized match scores and eligibility status for `STUDENT` users only; companies, academicians, and admins receive non-personalized listing specifications.
  - **Profile-Level Consent Enforcement**:
    - Application submission requires explicit confirmation: `profileConsentGranted` must be explicitly `true` (never default true).
    - Persists `disclosedProfileFields` array, `consentTextVersion` (e.g. `"v1.0-2026-11"`), and server-recorded `consentGrantedAt` timestamp.
    - Duplicate applications for the same opportunity are prevented via database unique constraints (`[opportunityId, studentId]`).
  - **Recruitment Lifecycle State Machine & Ownership**:
    - Allowed transitions: `APPLIED` -> `UNDER_REVIEW` -> `SHORTLISTED` -> `INTERVIEW` -> `SELECTED` | `REJECTED`.
    - Student withdrawal: `APPLIED` | `UNDER_REVIEW` -> `WITHDRAWN` (locked once shortlisted or scheduled for interview).
    - Recruiter access and status mutations are strictly restricted to the company that owns the opportunity (`Opportunity.companyId == req.user.companyProfile.id`).
    - Every transition appends an immutable audit row to `ApplicationStatusHistory`.
  - **Notification & Email Integration**:
    - Status changes and interview scheduling generate in-app notification rows.
    - Transactional emails are dispatched to the student when scheduled for an interview or selected (with console `[LOCAL DEV ONLY - DEMO MODE]` fallback when SMTP credentials are absent).
- **Frontend Deliverables**:
  - Student opportunity discovery with search, department/type filters, bookmark toggling, hard eligibility pass/fail indicators, and match score badges.
  - Application consent modal (S10) displaying explicit disclosure checklist of profile fields being shared (resumes/certificates decoupled to Phase 5).
  - Employer applicant directory, candidate review dossier (profile view only), and interview scheduling interface.
- **Observable Exit Criteria**:
  - Company registers and remains in `PENDING_APPROVAL` until College Admin approves via `AD03`.
  - Company creates an opportunity; listing remains invisible to students until College Admin approves via `AD04`.
  - Student meeting department and CGPA criteria passes the hard eligibility gate and can submit application with profile consent; application appears immediately in the owning company's screening directory (`C06`).
  - Ineligible student (failing CGPA or department criteria) receives an explicit eligibility failure reason, and application submission is disabled.
  - Submitting an application without checking consent returns HTTP `400 Bad Request` (`code: "CONSENT_REQUIRED"`).
  - Recruiter updates status to `INTERVIEW` and inputs meeting date/link; student receives an in-app notification and transactional email (or local dev console log).
  - Attempting to submit a duplicate application returns HTTP `409 Conflict`.
  - Company A attempting to access applicants to Company B's listing returns HTTP `403 Forbidden` (Resource Ownership Guard).

---

### Phase 4: Academician Portal, Collaboration Programs & Institutional Analytics
- **Status**: PLANNED (Target for Sprint 4).
- **Goal**: Implement faculty collaboration programs, student advisee monitoring with strict privacy scoping, project milestone reviews, college admin analytics, curriculum alignment insights, and CSV reports.
- **Screen Coverage**: `A01`–`A08` (Academician Portal), `AD01`–`AD02` (Admin Users), `AD06` (Institutional Reports), `AD07` (Collaboration Programs), `AD08` (College Settings).
- **Backend Deliverables**:
  - Prisma migrations for `AcademicianProfile`, `AdviseeAssignment`, `CollaborationProgram`, `ExpressionOfInterest`, `Course`, `CourseSkillMapping`, `MentorshipLog`, `ProjectMilestone`.
  - **Faculty Authorization & Advisee Scope Enforcement (Decision D2)**:
    - Faculty members can access individual student dossiers, assessment results, and milestone submissions **only for students explicitly assigned to them as advisees** (via `AdviseeAssignment`).
    - For students outside the faculty member's advisee scope, the faculty portal displays **aggregate departmental cohort statistics only** (e.g. average departmental readiness, common skill gaps), preventing unauthorized inspection of individual student records.
  - **Institutional Analytics Engine**:
    - Aggregates live portal data: student registration counts, assessment participation, skill-gap distributions by department, placement-readiness bands.
    - **Industry Skill Demand Source Definition**: Skill demand metrics are derived **strictly from opportunities posted on this portal by approved companies**, cross-referenced against curriculum mappings (`CourseSkillMapping`). External labor-market feeds are not connected and are explicitly documented as out of scope.
  - **CSV Report Generation**: Export endpoints for Student Readiness, Departmental Skill Gaps, and Portal Opportunity Demand.
  - Administrative audit logging for all approval actions and user status changes.
- **Frontend Deliverables**:
  - Faculty dashboard with advisee lists, student skill radars (for assigned advisees), and milestone review forms.
  - Faculty collaboration board for browsing industry FDPs/consultancies and submitting Expressions of Interest (EOIs) with written credentials (file attachments decoupled to Phase 5).
  - College Admin analytics dashboard with visual distribution charts, curriculum-vs-demand comparison tables, and CSV export buttons.
- **Observable Exit Criteria**:
  - Faculty can view detailed skill profiles and record mentorship notes **only for assigned advisees**; attempting to query an unassigned student's profile via direct API request returns HTTP `403 Forbidden`.
  - Department overview screens for faculty display aggregated cohort metrics with individual student identifiers masked or omitted.
  - Faculty submits an EOI for a collaboration program; sponsoring company can review and accept/decline.
  - College Admin views analytics dashboard; metrics accurately reflect active database counts derived from portal listings.
  - CSV export generates valid downloadable CSV files matching stored database records.
  - Audit log (`AuditLog` table) records entries for company verification, opportunity approval, and user status toggles with actor ID and timestamp.

---

### Phase 5: Student Portfolio & Cloudinary Document Vault with File-Level Consent
- **Status**: PLANNED (Target for Sprint 5).
- **Goal**: Implement student portfolio items, Cloudinary private document integration, signed upload signatures, short-lived delivery URLs, and file-level sharing consent linking resumes/certificates to applications.
- **Screen Coverage**: `S02`, `S03` (Portfolio & Documents), `S10` (Extended Document Consent Selection), `C07` (Candidate Document Access).
- **Backend Deliverables**:
  - Prisma migrations for `PortfolioItem`, `Document`, `DocumentConsentGrant`.
  - **Cloudinary Storage Adapter**:
    - Generates cryptographic upload signatures for direct client upload to Cloudinary authenticated storage.
    - Generates short-lived (15-minute) signed download URLs for authorized consumers.
    - **Resilience Fallback**: If Cloudinary API credentials (`CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) are missing, the API returns HTTP `503 Service Unavailable` with `code: "EXTERNAL_SERVICE_ERROR"` and message `"File storage service unavailable"`. The system never records fake uploads or claims success when storage is unconfigured.
  - **Document Sharing Consent Extension & Lifecycle**:
    - Extends Phase 3 application workflow: students can now select specific uploaded resumes/certificates to share with an employer.
    - Creates `DocumentConsentGrant` records binding selected `documentId`s to the `applicationId`, with explicit lifecycle states: `status: 'ACTIVE' | 'REVOKED' | 'EXPIRED'`.
    - Revocation support: Student can revoke document access (`PATCH /api/v1/documents/consent-grants/:id/revoke`), preserving audit timestamps (`revokedAt`).
    - Employer access to student documents (`GET /api/v1/documents/:id/access-url`) strictly verifies that an active `DocumentConsentGrant` exists for an opportunity owned by that employer.
- **Frontend Deliverables**:
  - Document management interface in S03 supporting PDF uploads (size limited to 5MB) with progress feedback.
  - Extended consent step in S10 displaying checkable list of student's uploaded resumes and certificates.
  - Document viewing drawer in C07 allowing recruiters to access consented candidate files via signed URLs.
- **Observable Exit Criteria**:
  - Student uploads a valid PDF resume; metadata is stored in PostgreSQL and binary is confirmed in Cloudinary.
  - If Cloudinary credentials are removed, upload UI shows a disabled state with clear configuration error message.
  - Candidate review screen (C07) allows recruiter to download consented resume via signed URL.
  - If a student revokes consent for a document, subsequent access attempts by the recruiter return HTTP `403 Forbidden`.
  - Direct attempt by an unauthorized company or third party to access student document URL returns HTTP `403 Forbidden`.
  - Document access tokens expire after 15 minutes, rendering expired URLs unusable.

---

### Phase 6: Approved Basic AI Career Guidance & Admin Question Drafting
- **Status**: PLANNED (Target for Sprint 6).
- **Goal**: Implement backend-mediated advisory AI features with strict prompt guardrails, privacy consent, honest demo fallbacks, and human-in-the-loop admin question drafting.
- **Scope Boundary**: As approved, **Resume Feedback** and **Mock Interview Practice** are **DEFERRED** from this semester's scope.
- **Included AI Features**:
  1. **AI Skill-Gap Explanation** (Contextual explanation of identified assessment gaps relative to target career role).
  2. **AI Learning Roadmap Guidance** (Advisory sequencing of curated catalogue resources).
  3. **AI Career Assistant Chat (`S12`)** (Conversational advisory guidance using student skill scores and platform context).
  4. **AI MCQ Question Drafting (`AD05`)** (Generates draft questions for College Admin review).
- **Backend Deliverables**:
  - Pluggable LLM adapter (`AIService`) interfacing with Google Gemini API (or OpenAI compatible endpoint).
  - Backend-only execution: frontend never communicates directly with LLM APIs; API keys remain strictly server-side.
  - **Prompt Guardrails**: System instructions enforce advisory tone, prohibit claiming hiring or official scoring authority, and reference only real platform catalogue items.
  - **Mandatory Human-in-the-Loop Review for AI Questions**:
    - AI-drafted questions are saved to `QuestionBank` with status `DRAFT_PENDING_REVIEW` and `isAiGenerated: true`.
    - AI-drafted questions **never** appear in active student assessments until a College Admin explicitly edits, reviews, and approves them in `AD05`.
  - **Demo Mode & Failure Handling**:
    - If `GEMINI_API_KEY` is missing, rate-limited (HTTP 429), or unavailable, the backend serves pre-authored deterministic advisory templates clearly labeled `[DEMO MODE: AI Provider Unreachable]`.
- **Frontend Deliverables**:
  - Conversational AI Career Assistant chat interface (S12) with chat reset option and persistent `[Advisory Guidance Only]` disclaimer tag.
  - Admin review interface in AD05 displaying pending AI question drafts with edit, approve, and discard actions.
- **Observable Exit Criteria**:
  - Student asks AI Career Assistant a career query; assistant returns contextual advice referencing student's target role and catalogue modules.
  - If LLM API key is unset, AI chat returns response labeled `[DEMO MODE: AI Provider Unreachable]` without crashing the API process.
  - College Admin triggers AI question generation for a selected skill; draft appears in pending review queue with status `DRAFT_PENDING_REVIEW`.
  - A student starting an assessment cannot receive an unapproved AI question draft (verified by query inspection where all served questions have `status = 'APPROVED'`).
  - College Admin approves the drafted question; status changes to `APPROVED` and becomes eligible for inclusion in published tests.

---

### Phase 7: Hardening, Observable Verification, Backup Restore Test & Handover
- **Status**: PLANNED (Target for Sprint 7).
- **Goal**: Perform comprehensive end-to-end acceptance testing, security auditing, responsive review across viewports, backup restore verification, seed script refinement, operational documentation, and handover packaging.
- **Backend & System Design Deliverables**:
  - Production single-instance readiness verification: PM2 cluster configuration, Nginx reverse proxy configuration, connection pool tuning, and automated database backup script (`scripts/backup-db.sh`).
  - **Automated Backup & Restore Verification**:
    - Daily logical backups via `pg_dump` with a 30-day retention policy; WAL archiving for PITR in production deployments.
    - **Observable Restore-Verification Criterion**: Execute a documented test restore script (`scripts/test-restore.sh`) restoring a logical snapshot into an isolated verification database; automated test script verifies table counts, foreign keys, and record integrity match the source snapshot exactly.
  - Complete database seed script (`prisma/seed.ts`) populating a realistic college environment.
  - Comprehensive `README.md` and `DEMO_GUIDE.md` detailing setup, environment variables, demo account credentials, and step-by-step walkthroughs.
- **Observable Exit Criteria**:
  - **Clean Build**: Both frontend and backend compile cleanly (`npm run build` exits with code 0 and zero TypeScript compiler warnings or errors).
  - **Automated Test Suite Success**: All committed CI checks pass (unit tests, integration tests, linting, type-checking); tests cover auth guards, scoring, matching, and consent validation.
  - **Observable Security & Access Verification**:
    - Requests with missing or expired tokens return HTTP `401 Unauthorized`.
    - Cross-role route access returns HTTP `403 Forbidden`.
    - Company attempting to access applicants to another company's listing returns HTTP `403 Forbidden`.
    - Faculty attempting to view an unassigned student's profile returns HTTP `403 Forbidden`.
    - Direct requests to private document URLs without valid student consent return HTTP `403 Forbidden`.
  - **Observable Backup & Restore Test**: Automated test restore runs cleanly; verifies that a database snapshot restores to an isolated test database with identical checksums and record counts.
  - **Resilience Verification**: Disconnecting Cloudinary, LLM, or SMTP causes graceful fallback banners without process crashes.
  - **End-to-End Acceptance Scenario Completion**: All 10 steps of the Product Scope Acceptance Scenario execute consecutively from registration to interview scheduling without unhandled exceptions or error boundary triggers.

---

## 3. System Scaling & Growth Stages (Planned Architecture)

Treating system design as an ongoing engineering requirement, SkillBridge is architected across three distinct development and operational stages. All non-local stages are **TARGET / PLANNED** architectures.

```
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+
|                                    SYSTEM SCALING & GROWTH STAGES                                         |
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+

STAGE 1: Local Development & Verification [TARGET FOR DEVELOPMENT]
┌────────────────────────────────────────────────────────┐
│ Local Developer Workstation                            │
│ - Vite Dev Server (port 5173)                          │
│ - Express Modular Monolith API (port 5000)             │
│ - Docker / Local PostgreSQL 15 (port 5432)             │
│ - Safe local demo adapters for Email, Cloudinary,      │
│   and LLM APIs with console logging fallback           │
└────────────────────────────────────────────────────────┘
                            │
                            ▼
STAGE 2: Initial Single-Instance Production [TARGET FOR V1 RELEASE]
┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Single Linux Host (4 vCPU, 8GB RAM - Cloud VPS or Container Instance)                               │
│                                                                                                     │
│   [Nginx Reverse Proxy]                                                                             │
│   ├── SSL/TLS Termination (Let's Encrypt)                                                           │
│   ├── Static Asset Delivery (Vite Production Build)                                                 │
│   └── Gzip Compression & IP Rate Limiting                                                           │
│             │                                                                                       │
│             ▼                                                                                       │
│   [SkillBridge Modular Monolith API (Node.js/Express)]                                              │
│   ├── PM2 Cluster Mode (Worker processes matching CPU cores)                                        │
│   ├── Stateless JWT token authentication (Zero server-side session affinity)                        │
│   ├── Shared internal Prisma connection pool (Tuned connection limit)                               │
│   └── Operational health checks (/api/v1/health & /api/v1/admin/system/health)                      │
│             │                                 │                              │                      │
│             ▼                                 ▼                              ▼                      │
│   [Managed PostgreSQL 15+]        [Cloudinary Secure CDN]           [Configured LLM API]            │
│   - Daily logical backups (30d)   - Signed private storage          - Google Gemini / OpenAI        │
│   - WAL archiving for PITR        - Short-lived delivery URLs       - Advisory career prompts only  │
└─────────────────────────────────────────────────────────────────────────────────────────────────────┘
                            │
                            ▼ (Triggered only when empirical benchmarks exceed single-host thresholds)
STAGE 3: Multi-Instance Horizontal Scale & High Concurrency [FUTURE PLANNED ARCHITECTURE]
┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Cloud VPC Architecture (e.g. AWS / GCP / DigitalOcean)                                              │
│                                                                                                     │
│                     [Cloud Load Balancer (AWS ALB / Nginx Plus)]                                    │
│                     ├── Round-robin / Least connections distribution                                │
│                     └── Automated health probe routing (/api/v1/health)                             │
│                                       │                                                             │
│             ┌─────────────────────────┼─────────────────────────┐                                   │
│             ▼                         ▼                         ▼                                   │
│    [API Instance 1]          [API Instance 2]          [API Instance N]                             │
│    (Stateless Node)          (Stateless Node)          (Stateless Node)                             │
│             │                         │                         │                                   │
│             └─────────────────────────┼─────────────────────────┘                                   │
│                                       │                                                             │
│             ┌─────────────────────────┴─────────────────────────┐                                   │
│             ▼                                                   ▼                                   │
│    [Redis 7 In-Memory Cluster]                         [PostgreSQL Primary (Write Node)]            │
│    ├── Shared JWT token revocation blacklist           ├── ACID transactions, write mutations       │
│    ├── Distributed rate limiting (express-rate-limit)  └── Streaming WAL replication                │
│    └── BullMQ background worker queues (Email, AI)                      │                           │
│                                                                         ▼                           │
│                                                        [PostgreSQL Read Replica(s)]                 │
│                                                        └── Read-only search, analytics, catalogue   │
└─────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Growth Stage Analysis & Operational Bounds (Illustrative Estimates)

*Note: All performance figures, concurrency numbers, and costs below are illustrative estimates subject to empirical benchmarking, load testing, and cloud provider pricing.*

| Stage | Illustrative Scale | Expected Operational Bottleneck | Proposed Architectural Change | Core Technical Benefit | Operational Complexity & Cost | Status |
|---|---|---|---|---|---|---|
| **Stage 1: Local Development** | 1–5 developers / QA | Environment mismatches; missing external credentials. | Docker Compose for PostgreSQL, `.env.example`, automated seed scripts, safe demo mode fallbacks. | Rapid zero-configuration developer onboarding; offline reproduction. | Low ($0/mo); runs locally. | **TARGET FOR DEV** |
| **Stage 2: Initial Single-Instance** | Single college campus deployment | Compute saturation during concurrent batch submissions if unclustered. | Nginx reverse proxy fronting Node.js in PM2 cluster mode; managed PostgreSQL instance with tuned connection pooling. | Multi-core compute utilization; zero application code refactoring; stateless API instances. | Low to Moderate ($25–$60/mo estimated for VPS + managed DB). | **TARGET FOR V1 RELEASE** |
| **Stage 3A: Horizontal API Scaling** | Multiple departments during simultaneous campus drives | Single VM compute/memory limits reached (e.g. sustained CPU > 70%). | Cloud Load Balancer (ALB) fronting multiple stateless Docker API containers. | Linear compute scaling; zero-downtime rolling deployments; high availability. | Moderate ($80–$160/mo estimated); requires container orchestration. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3B: Shared Cache & Async Queues** | High frequency read traffic on static catalogues | Database connection saturation from redundant read queries; blocking external API calls. | Redis 7 cluster for API response caching, distributed rate-limiting, and BullMQ worker queues for async jobs. | Offloads repeated read queries from primary DB; non-blocking background email/AI execution. | Moderate ($40–$80/mo estimated); requires cache invalidation logic. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3C: Database Read Replicas** | Heavy analytical aggregation workloads | Analytical reporting queries competing with transactional writes for DB IOPS. | Provision one PostgreSQL Read Replica; route reporting and catalogue search queries to replica. | Isolates transactional writes from heavy analytical aggregation queries. | High ($150–$300/mo estimated); requires replication lag monitoring. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3D: Database Partitioning & Sharding** | Multi-institution scaling (> 50,000 students) | Monolithic table growth in `AssessmentResponse` and `AuditLog` exceeding relational indexing efficiency. | PostgreSQL declarative table partitioning by `academic_year` or `college_id`. | Constant query execution time regardless of historical table growth. | High complexity; requires specialized DBA migration tooling. | **DEFERRED (Requires measured operational need & team approval)** |
| **Stage 3E: Microservices Decomposition** | Multiple autonomous engineering teams | Large unified codebase coordination challenges across separate business departments. | Extract Independent Services: Auth Service, Assessment Service, Recruitment Service. | Independent service deployments and language polyglot options. | High operational complexity; distributed sagas; service mesh overhead. | **REJECTED FOR V1 (Modular Monolith strictly enforced)** |

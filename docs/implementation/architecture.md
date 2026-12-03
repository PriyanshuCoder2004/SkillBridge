# SkillBridge Technical Architecture Specification

## Document Overview
This document specifies the technical architecture for **SkillBridge**, a web-based Academia–Industry Collaboration Portal built for a single college with multiple academic departments. 

As mandated by the product scope, SkillBridge is architected strictly as a **Modular Monolith**. It avoids microservices overhead while enforcing strict internal domain boundaries, stateless execution, single-college tenant boundaries, and robust resilience patterns for third-party integrations.

---

## 1. High-Level Architectural Rationale

### Why a Modular Monolith?
SkillBridge serves a single academic institution with four tightly interdependent user roles (Student, Company, Academician, College Admin). The workflows require strong ACID transactional integrity across boundaries (for example, applying for an opportunity atomically verifies eligibility, records consent, locks listing status, creates an application audit record, and updates notification queues). 

A microservices architecture would introduce distributed transactions (sagas), complex network failure modes, service mesh overhead, and premature operational complexity that is unsuited for a college-scale production deployment.

Instead, SkillBridge employs a **Modular Monolith**:
- **Single Deployable Unit**: Unified codebase, shared build pipeline, zero inter-service network latency for core business logic.
- **Strict Domain Encapsulation**: Organized into distinct backend feature modules (`auth`, `student`, `company`, `academician`, `admin`, `assessment`, `opportunity`, `matching`, `portfolio`, `ai`, `notification`).
- **Bounded Contexts**: Modules interact via typed in-process service interfaces or mediator events, not ad-hoc cross-table mutations.
- **Stateless Runtime**: API processes hold zero in-memory session state, allowing seamless scaling from a single server to multiple load-balanced instances behind Nginx or AWS ALB without refactoring.

```
+----------------------------------------------------------------------------------------------------+
|                                    SKILLBRIDGE CLIENT (SPA)                                        |
|                     React 18 + TypeScript + Vite + Tailwind CSS + TanStack Query                   |
+----------------------------------------------------------------------------------------------------+
                                                  │  HTTPS (REST + JSON)
                                                  ▼
+----------------------------------------------------------------------------------------------------+
|                                SKILLBRIDGE MODULAR MONOLITH (API)                                  |
|                                Node.js + Express + TypeScript                                      |
|                                                                                                    |
|  [Auth & RBAC Middleware] ── [Global Error Handler] ── [Input Validator (Zod)] ── [Health Probes]  |
|  ────────────────────────────────────────────────────────────────────────────────────────────────  |
|  MODULES:                                                                                          |
|  ├── Auth & Users         ├── Assessments & Scoring     ├── Document Vault (Cloudinary Adapter)    |
|  ├── Student Profile      ├── Opportunities & Apply     ├── AI Career Gateway (LLM Adapter)        |
|  ├── Company Portal       ├── Matching Engine           ├── In-App Notifications                   |
|  ├── Academician Portal   ├── Learning Roadmap          └── System Audit & Governance              |
|  └── College Admin        └── Curriculum Alignment                                                 |
|                                                                                                    |
|  [Prisma Data Access Layer / Type-Safe Query Engine]                                               |
+----------------------------------------------------------------------------------------------------+
              │                                      │                                │
              ▼                                      ▼                                ▼
+───────────────────────────+      +───────────────────────────────────+   +─────────────────────────+
|   PRIMARY DATABASE        |      |      CLOUDINARY SECURE CDN        |   |   CONFIGURED LLM API    |
|   PostgreSQL 15+          |      |  - Private / Authenticated Mode   |   |   Google Gemini /       |
|   - Single-College Scope  |      |  - Resumes & Certificates         |   |   OpenAI Compatible     |
|   - Prisma Migrations     |      |  - Short-lived signed URLs        |   |   - Backend-only access |
|   - Relational Integrity  |      +───────────────────────────────────+   |   - Fallback stubs      |
+───────────────────────────+                        │                     +─────────────────────────+
                                                     ▼                                │
                                           +───────────────────+                      ▼
                                           |  EMAIL PROVIDER   |           +─────────────────────────+
                                           |  SMTP / Resend    |           |   DETERMINISTIC LOGIC   |
                                           |  (Optional / Log) |           |   - MCQ Scoring         |
                                           +───────────────────+           |   - Readiness Gauge     |
                                                                           |   - Opportunity Match   |
                                                                           +─────────────────────────+
```

---

## 2. Technology Stack & Component Selection

| Layer | Selected Technology | Technical Justification |
|---|---|---|
| **Frontend Framework** | **React 18 (TypeScript) + Vite** | Fast HMR, strong component ecosystem, predictable DOM rendering, zero SSR complexity needed for an authenticated single-institution portal. |
| **Styling & UI Components** | **Tailwind CSS + Lucide Icons + Headless UI** | Utility-first CSS aligns directly with the reference UI screens (`docs/ui-reference/`); lightweight, accessible component primitives without heavy bundle bloat. |
| **Client State & Data Fetching** | **TanStack Query (React Query v5)** | Declarative server-state caching, automatic background refetching, optimistic UI updates for status toggles, out-of-the-box loading/error states. |
| **Backend Runtime & Framework** | **Node.js (LTS 20+) + Express (TypeScript)** | Mature, enterprise-tested ecosystem; asynchronous I/O ideal for API gateways and database operations; seamless TypeScript type sharing between DTOs and client contracts. |
| **Data Validation** | **Zod** | Schema-first runtime validation for all API request bodies, query parameters, and environment configurations. Guarantees type safety at boundaries. |
| **ORM & Database Client** | **Prisma ORM** | Declarative schema modeling, automatic migration management (`prisma migrate`), type-safe queries preventing SQL injection, easy seeding for demo flows. |
| **Primary Database** | **PostgreSQL 15+** | Relational integrity, ACID compliance, native JSONB support for semi-structured question options, powerful indexing (B-tree, GIN), strong performance on relational joins. |
| **File Storage** | **Cloudinary (Private / Authenticated)** | Offloads binary storage from PostgreSQL; enforces private access tokens for resumes/certificates; signed short-lived delivery URLs; transformation/thumbnail capabilities. |
| **AI Integration** | **Configurable LLM Adapter (Backend Only)** | Secure backend-mediated LLM completions for approved advisory features: AI Career Assistant (`S12`), skill-gap explanations (`S06`), learning roadmap sequencing (`S07`), and Admin question drafting (`AD05`). Direct client calls are strictly prohibited. *(Note: Resume Feedback and Mock Interview practice are formally DEFERRED from this semester's scope. Specific LLM provider and model versions are configurable in environment variables, with availability checked when implementation begins).* |
| **Email Delivery** | **Nodemailer / Resend (Pluggable)** | Interface-based email sender. Configurable for live SMTP in production; falls back to structured console/demo logging in local and test environments. |

---

## 3. Core Architectural Principles

### 3.1 Single-College Data Isolation
SkillBridge is designed for a single academic institution with multiple departments (e.g. Computer Science, Information Technology, Electronics, Mechanical).
- Every academic profile, student record, faculty assignment, curriculum mapping, and listing approval is scoped to the institutional tenant (`collegeId`).
- Multi-tenancy isolation is enforced at the database layer (foreign key constraints to `College`) and checked via backend context middleware (`req.collegeId`).
- Public self-registration is permitted only for Students, Academicians, and Companies. The **College Admin** account is provisioned strictly through controlled database seeding or CLI commands, preventing unauthorized administrative escalation.

### 3.2 Stateless API Architecture & Process Model
- **Deployable Modular Monolith with Clustered Workers**: The backend is architected as a single deployable modular monolith codebase. In production, PM2 cluster mode executes **multiple stateless worker processes** across available CPU cores on a single host, sharing the HTTP port via OS kernel socket load-balancing, while maintaining a single deployable artifact with zero inter-service network boundaries.
- **Dual-Token Stateless Execution & Session Security**:
  - **Short-lived Access Token**: 15-minute expiration, returned in the JSON login response body and stored exclusively in ephemeral in-memory authentication state (e.g. in-memory JS closure / auth context variable); transmitted in requests via standard HTTP header `Authorization: Bearer <accessToken>`. It is **never** stored in `localStorage` or `sessionStorage`. Holding access tokens in ephemeral memory prevents persistent token theft across browser sessions. However, in-memory tokens remain accessible to any malicious script executing in the page context during an active session; in-memory storage reduces token persistence, but does not eliminate XSS risk.
  - **Rotating Refresh Token**: 7-day expiration, transmitted exclusively via an `HttpOnly`, `SameSite=Strict`, `Path=/api/v1/auth` cookie (with `Secure` enabled in production HTTPS); stored hashed in PostgreSQL with token-family reuse detection (`familyId`, `replacedByTokenHash`).
  - **CSRF & Origin Defense**: The server enforces Origin / Referer validation middleware on cookie-authenticated endpoints under `/api/v1/auth` (`/refresh` and `/logout`). Requests carrying cookies must match the trusted client origin (`APP_FRONTEND_URL`), terminating mismatched cross-site requests with HTTP `403 Forbidden`.
  - **Session Termination**: When logging out (`POST /api/v1/auth/logout`), the session family is marked `revoked: true` in PostgreSQL and the cookie is cleared in the client browser using matching Path (`/api/v1/auth`), SameSite (`Strict`), and Secure attributes with `Max-Age=0`.
- No session affinity (sticky sessions) or local filesystem dependencies are required. Any API worker process or container can handle any client request, paving the way for effortless horizontal scaling.

### 3.3 Defense-in-Depth Authorization & Role Guarding
Authorization is verified across three distinct checkpoints:
1. **Route Middleware (`authenticateJWT`)**: Validates token signature, expiration, email verification (`isEmailVerified === true`), and user account status (`ACTIVE` vs `SUSPENDED`).
2. **Role Guard Middleware (`requireRole(['STUDENT', 'COMPANY', 'ACADEMICIAN', 'COLLEGE_ADMIN'])`)**: Blocks unauthorized roles before controller execution.
3. **Resource Ownership Guard**: Ensures an authenticated company can only view applicants to *its own* listings; an academician can only view advisees in *their authorized scope* (`AdviseeAssignment`); a student can only view *their own* documents.

### 3.4 Operational Health Probes & Metrics Transparency
- **Public Liveness Probe (`GET /api/v1/health`)**: Returns minimal `{ status: "ok" }` with HTTP 200 for load balancers and reverse proxies without leaking internal host diagnostics, memory, or database versions.
- **Protected Diagnostic Probe (`GET /api/v1/admin/system/health`)**: Restricted to `COLLEGE_ADMIN`; returns database connection pool metrics, external service configuration statuses, and process uptime.
- **Public Landing Page Metrics**: Aggregated counts on `G01` (e.g. registered students, partner companies, approved opportunities) derive strictly from live portal database aggregations or are visibly labeled as **"Illustrative Sample Metrics"** during demo mode.

---

## 4. Resilience & Graceful Degradation Strategy

SkillBridge integrates with three external SaaS systems: Cloudinary, Email Provider, and LLM AI Provider. The application must never crash or display broken white screens if an external provider is unreachable or credentials are missing.

```
+─────────────────────────+──────────────────────────────────────+───────────────────────────────────────────────+
| External Service        | Failure Trigger                      | Resilience & Graceful Degradation Behavior    |
+─────────────────────────+──────────────────────────────────────+───────────────────────────────────────────────+
| **Cloudinary**          | Missing API keys, network timeout,   | - UI displays clear "Document Storage         |
| (Private File Storage)  | quota exhaustion (401/429/500).      |   Unavailable" banner.                        |
|                         |                                      | - Upload button disabled with honest feedback.|
|                         |                                      | - Existing records show metadata without      |
|                         |                                      |   pretending files are downloadable.          |
|                         |                                      | - Never stores 0-byte fake uploads or claims  |
|                         |                                      |   success when upload failed.                 |
|                         |                                      | - Revocation/withdrawal/rejection blocks new  |
|                         |                                      |   signed URL issuance immediately.            |
+─────────────────────────+──────────────────────────────────────+───────────────────────────────────────────────+
| **AI Provider**         | Missing LLM API key, rate limit      | - AI Career Assistant (S12), Skill-Gap        |
| (Gemini / OpenAI API)   | (429), gateway timeout (504).        |   Explanation, and Roadmap Sequencing enter   |
|                         |                                      |   "Advisory Demo Mode".                       |
|                         |                                      | - Returns pre-authored, deterministic advice  |
|                         |                                      |   templates clearly labeled "[Demo Mode]".    |
|                         |                                      | - Official MCQ scoring, skill gap delta, and  |
|                         |                                      |   readiness metrics remain 100% operational   |
|                         |                                      |   (since they are deterministic, not AI).     |
|                         |                                      | - (Note: Resume Feedback and Mock Interview   |
|                         |                                      |   are deferred from this semester's scope).   |
+─────────────────────────+──────────────────────────────────────+───────────────────────────────────────────────+
| **Email Service**       | SMTP down, invalid credentials,      | - In production/staging, tokens and reset URLs|
| (Nodemailer / Resend)   | delivery rejection.                  |   are NEVER logged or leaked.                 |
|                         |                                      | - In local dev (NODE_ENV === 'development'),  |
|                         |                                      |   visibly labeled demo URL is logged to       |
|                         |                                      |   terminal console only.                      |
|                         |                                      | - In-app notifications continue without loss. |
+─────────────────────────+──────────────────────────────────────+───────────────────────────────────────────────+
```

### Model Agnosticism & Dynamic Availability
The architecture enforces strict LLM provider and model agnosticism:
- **No Hardcoded Versions**: Architecture and backend logic do not hard-code specific model strings.
- **Configurable Adapter**: The backend interfaces via a pluggable `AIService` adapter configured through environment variables (e.g. `AI_PROVIDER`, `AI_MODEL_NAME`, `AI_API_KEY`).
- **Dynamic Check**: When backend execution starts, the service dynamically verifies provider connectivity and model availability, transitioning immediately to labeled advisory templates if uncredentialed or unreachable.
- **Scope Boundary**: Core deterministic calculations (MCQ scores, skill gaps, readiness indicators, opportunity match ratios) run entirely on in-engine TypeScript math with zero LLM dependency. Resume Feedback and Mock Interview simulator features are formally **deferred** from this semester's release scope.

### Signed Document URLs & Access Revocation Architecture
- **Issuance Block**: Consent revocation by a student (`PATCH /api/v1/documents/consent-grants/:id/revoke`), application withdrawal (`WITHDRAWN`), or application rejection (`REJECTED`) immediately transitions `DocumentConsentGrant.status` to `REVOKED` or `EXPIRED` and **blocks the issuance of any new signed Cloudinary access URLs immediately**.
- **Edge URL Invalidation Notice**: Previously issued signed download URLs (issued with a short 15-minute TTL) may remain usable at the CDN level until their cryptographic expiry timestamp elapses, unless Cloudinary provider-side CDN asset invalidation / access revocation APIs are explicitly implemented and verified.
- **Rejection Access & Retention Boundary**: Upon application rejection, portal document access is locked immediately (issuance of new signed URLs blocked). Recruiter evaluation notes and audit trails (`ApplicationStatusHistory`) are preserved for compliance. Extended post-rejection document access or document retention duration is an open team decision awaiting formal team/compliance approval.

---

## 5. Database Architecture, Connection & Storage Strategy

### 5.1 Connection Management & Pooling
- **Connection Pool**: Managed via Prisma client connecting to PostgreSQL with tuned connection pool parameters (`connection_limit = 20`, `pool_timeout = 10s`).
- **Connection Re-use**: A single singleton Prisma client instance is shared across all Express modules to prevent connection leaks during high-concurrency requests.

### 5.2 Indexing & Query Optimization Strategy
To support an illustrative performance target of sub-100ms API response times for standard queries (subject to empirical measurement and load testing before production sign-off), the following primary indices are enforced:
- `idx_users_email` (Unique B-tree on `User.email`)
- `idx_applications_opportunity_status` (Compound B-tree on `Application(opportunityId, status)` for fast recruiter screening queries)
- `idx_applications_student` (B-tree on `Application(studentId)` for student dashboard pipeline)
- `idx_assessment_attempt_student` (B-tree on `AssessmentAttempt(studentId, completedAt)` for student progress tracking)
- `idx_opportunities_college_status` (Compound B-tree on `Opportunity(collegeId, status, deadline)` for public student search)
- `idx_audit_logs_created` (Desc B-tree on `AuditLog(createdAt)` for admin activity feeds)

### 5.3 Backup, Retention & Restore-Verification Architecture
- **Daily Automated Logical Backups**: Managed via PostgreSQL `pg_dump` exporting relational schema DDL and table records daily to encrypted off-site cloud storage with a 30-day retention policy.
- **Continuous WAL Archiving & Physical Snapshots**: Write-Ahead Logs (WAL) continuously archived alongside daily physical volume snapshots in managed production deployments to enable Point-in-Time Recovery (PITR) to any point within the past 7 days.
- **Observable Restore-Verification Criterion**: A documented and testable restore procedure (`scripts/test-restore.sh`) restores a logical backup archive into an isolated test verification database to verify table counts, foreign keys, and record integrity match the source snapshot exactly.
- **Idempotent Migrations**: All schema adjustments are executed strictly through version-controlled Prisma migration files (`prisma/migrations/*`).

---

## 6. System Evolution & Staged Growth Roadmap

Treating system design as an ongoing engineering requirement, SkillBridge is architected to evolve through three distinct stages without requiring code rewrites. All software and deployment stages are **PLANNED / TARGET** architectures; planning documents represent **Documentation prepared/reviewed**.

```
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+
|                                      SYSTEM GROWTH STAGES OVERVIEW                                        |
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+

  STAGE 1: Local Development & Verification [TARGET FOR DEVELOPMENT]
  ┌────────────────────────────────────────────────────────┐
  │ Local Developer Workstation                            │
  │ - Vite Dev Server (port 5173)                          │
  │ - Express Modular Monolith API (port 5000)             │
  │ - Docker / Local PostgreSQL 15 (port 5432)             │
  │ - Safe local demo adapters for Email, Cloudinary, LLM  │
  └────────────────────────────────────────────────────────┘
                              │
                              ▼
  STAGE 2: Initial Single-Instance Production [TARGET FOR V1 RELEASE]
  ┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ Single Linux Host (Docker Compose / Cloud VPS)                                                      │
  │                                                                                                     │
  │   [Reverse Proxy: Nginx] (SSL Termination, Gzip, Rate Limiting, Static Asset Caching)              │
  │             │                                                                                       │
  │             ▼                                                                                       │
  │   [SkillBridge Modular Monolith API (Node.js/Express)]                                              │
  │   - In-process domain modules (Auth, Students, Recruiters, Assessments)                             │
  │   - Stateless REST endpoints with health probes (/api/v1/health)                                    │
  │   - Internal connection pool (Prisma)                                                               │
  │             │                                 │                              │                      │
  │             ▼                                 ▼                              ▼                      │
  │   [Managed PostgreSQL 15+]        [Cloudinary Secure CDN]           [Configured LLM Adapter]        │
  │   - 30-day backups & WAL PITR     - Signed private docs             - Backend-only advisory guidance│
  │                                                                     - Provider/model configured via │
  │                                                                       environment variables         │
  └─────────────────────────────────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼ (Triggered only when empirical benchmarks exceed single-host thresholds)
  STAGE 3: Multi-Instance Horizontal Scale & High Concurrency [FUTURE PLANNED ARCHITECTURE]
  ┌─────────────────────────────────────────────────────────────────────────────────────────────────────┐
  │ Cloud VPC Architecture (e.g. AWS / DigitalOcean / GCP)                                              │
  │                                                                                                     │
  │                     [Cloud Load Balancer (ALB / Nginx Plus)]                                        │
  │                     - Round-robin / Least connections                                               │
  │                     - Health-check driven routing (/api/v1/health)                                  │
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
  │    [Redis Cluster (In-Memory)]                         [PostgreSQL Primary (Write Node)]            │
  │    - Shared JWT revocation blacklist                   - ACID transactions, write mutations         │
  │    - Distributed rate-limiting counters                - Asynchronous streaming replication         │
  │    - BullMQ background job queues (Email/AI)                            │                           │
  │                                                                         ▼                           │
  │                                                        [PostgreSQL Read Replica(s)]                 │
  │                                                        - Read-only search, analytics, queries       │
  └─────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Growth Stage Analysis Matrix (Illustrative Estimates)

*Note: All performance, concurrency, and cost figures below are illustrative estimates subject to empirical benchmarking and load testing before production provisioning.*

| Stage | Illustrative Target Scale | Expected Operational Bottleneck | Proposed Architectural Change | Core Benefit | Operational Cost & Overhead | Implementation Status |
|---|---|---|---|---|---|---|
| **Stage 1: Local Development** | 1–5 developers / QA | Environment mismatches; missing local credentials. | Docker Compose for PostgreSQL, dotenv configuration, seeded baseline datasets, safe demo fallbacks. | Rapid developer onboarding, reproducible workflows. | $0/mo; runs locally. | **TARGET FOR DEV** |
| **Stage 2: Initial Single-Instance** | Single college campus deployment (~5,000 students) | Compute core saturation during simultaneous campus batch submissions if unclustered. | Nginx reverse proxy fronting multiple stateless Node.js worker processes managed via PM2 cluster mode for one deployable modular monolith; managed PostgreSQL instance. | Multi-core compute utilization; zero architecture changes required; stateless instances. | Estimated $25–$60/mo (VPS + managed DB). | **TARGET FOR V1 RELEASE** |
| **Stage 3A: Horizontal API Scaling** | Multiple departments during peak simultaneous drives | Single VM compute/memory limits reached (sustained CPU > 70%). | Cloud Application Load Balancer (ALB) fronting multiple stateless Docker API containers. | Linear compute scaling; zero-downtime rolling deployments. | Estimated $80–$160/mo; requires container orchestration. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3B: Shared Cache & Async Queues** | High-frequency read queries on static catalogues | Repeated DB hits for static skills catalogue; blocking HTTP calls to AI APIs. | Add Redis 7 cluster for API caching, distributed rate-limiting, and BullMQ worker queues for async AI tasks. | Offloads repeated read queries from primary DB; non-blocking background task execution. | Estimated $40–$80/mo; requires cache invalidation logic. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3C: Database Read Replicas** | Heavy analytical aggregation reporting | Analytical reporting queries competing with transactional writes for DB IOPS. | Provision one PostgreSQL Read Replica; route reporting and catalogue search queries to replica. | Isolates transactional writes from heavy analytical aggregation queries. | Estimated $150–$300/mo; adds replication lag monitoring. | **FUTURE PLANNED ARCHITECTURE** |
| **Stage 3D: Partitioning & Sharding** | Multi-institution / > 50,000 students | Monolithic table growth in `AssessmentResponse` and `AuditLog` exceeding relational indexing efficiency. | PostgreSQL table partitioning by `academic_year` or `college_id`. | Constant query execution time regardless of historical table growth. | High complexity; requires specialized DBA migration tooling. | **DEFERRED (Requires measured need & team sign-off)** |

# SkillBridge Decision Package: Confirmed Decisions & Pending Approvals

## Document Overview
This document records the architectural and operational decisions for **SkillBridge**, a single-college Academia–Industry Collaboration Portal. 

Decisions are formally categorized as follows:
1. **Confirmed Baseline Decisions (C1–C7)**: Foundational scope and architectural guardrails agreed at project kickoff.
2. **Approved Implementation Decisions (D1–D6)**: Concrete design choices approved by the project team for Phase 1 execution.

---

## 1. Confirmed Baseline Decisions (C1–C7)

| ID | Confirmed Decision | Scope & Architectural Rule |
|---|---|---|
| **C1** | **Single-College Boundary & Four Roles** | Built for one college with multiple academic departments. Four authenticated user roles: **Student**, **Company**, **Academician**, and **College Admin**. Multi-college tenancy and a separate Platform Admin are strictly out of scope. |
| **C2** | **College Admin Account Provisioning** | Public self-registration for `COLLEGE_ADMIN` is strictly disabled. The primary admin account is provisioned exclusively via database seeding (`prisma/seed.ts`) or administrative CLI. Secondary admin accounts must be created/approved by an existing Admin in `AD02`. |
| **C3** | **Email as a Required Capability** | Email integration is required. Phase 1 implements password reset and account verification; Phase 3/4 implements interview and status notifications. In production, sensitive tokens and URLs are **never** logged or leaked. When credentials are absent during local development, demo mode logs visibly labeled URLs to the terminal console only (`NODE_ENV === 'development'`). |
| **C4** | **Staged Application Consent** | Decoupled dependency: Phase 3 enforces student consent for **available profile fields** (CGPA, department, skills, contact info). Phase 5 introduces the Cloudinary document vault and extends consent to file-level grants (`DocumentConsentGrant`) for resumes and certificates. |
| **C5** | **Semester AI Scope Boundary** | **Resume Feedback** and **Mock Interview Practice** are formally **deferred** from this semester's release. AI is strictly bounded to: (1) Skill-gap explanation, (2) Curated learning-roadmap guidance, (3) Conversational career assistant (`S12`), and (4) Admin-reviewed AI question drafting (`AD05`). |
| **C6** | **Institutional Analytics Demand Source** | Industry skill demand metrics are computed **strictly from active, approved opportunities posted on this portal by registered companies**. No external scrapers or live labor-market feeds are connected. |
| **C7** | **Modular Monolith V1 Architecture** | V1 is strictly a modular monolith running in a single stateless Express process and single PostgreSQL database. Load balancing and multiple API instances represent future architecture; microservices and database sharding are deferred options requiring measured operational justification and team sign-off. |

---

## 2. Approved Implementation Decisions (D1–D6)

### Decision D1: Public Landing Page Scope & Entry Flow
* **Context**: UI reference `G01` is titled "Account Access Hub" in some visual mockups, whereas `SCREEN_INDEX.md` and the Product Scope define it as the public institutional landing page.
* **Approved Choice: Option A**: Build `G01` as the comprehensive public institutional landing page showcasing platform value, the *Assess -> Analyze -> Learn -> Match -> Apply -> Track* journey, college branding, and aggregate metrics (using real portal counts or clearly marked sample demo data), with clear call-to-action buttons directing users to Sign In (`G02`) or Select Registration Role (`G03`).
* **Rationale**: Preserves institutional credibility for visiting corporate recruiters, prospective students, and academic accreditors while retaining direct links for returning users.
* **Status**: **Approved (Option A Confirmed by Team)**.

---

### Decision D2: Faculty Advisee Scope & Authorization Boundary
* **Context**: Determining the data privacy and authorization boundary for faculty viewing students in screen `A03` ("My Students & Advisees") and `A04` ("Student Progress & Skill Profile").
* **Approved Choice: Option A (Strict Advisee Assignment with Departmental Cohort Aggregates)**:
  - Faculty members can access detailed personal profiles, skill radar breakdowns, assessment histories, and milestone submissions **only for students explicitly assigned to them as advisees** via `AdviseeAssignment`.
  - For all other students in their department, faculty members view **aggregate cohort statistics only** (e.g. departmental average readiness score, common skill gap distributions), with individual student names and identifiers masked.
  - Direct API requests to inspect unassigned students return HTTP `403 Forbidden`.
* **Rationale**: Strictly enforces student data privacy, complies with academic confidentiality standards, and prevents unauthorized browsing of non-advisee student records.
* **Status**: **Approved (Option A Confirmed by Team)**.

---

### Decision D3: Academician Registration & Account Approval Lifecycle
* **Context**: Reconciling `product-scope.txt` Section 5.1 (faculty associated with college/dept) with `SCREEN_INDEX.md` and `G05` (faculty account creation).
* **Approved Choice: Option A (Mandatory College Admin Verification)**:
  - When an academician self-registers via `G05`, their account is created with `status: PENDING_APPROVAL` and `isEmailVerified: false`.
  - The faculty member must verify their email, and their account must be explicitly verified and approved by a College Admin in `AD02` before sign-in is allowed.
* **Rationale**: Prevents unauthorized individuals from self-registering as faculty and accessing sensitive student advisee data or submitting industry research EOIs without institutional authorization.
* **Status**: **Approved (Option A Confirmed by Team)**.

---

### Decision D4: Placement-Readiness Formula Normalization & Neutral Bands
* **Context**: The product scope requires a transparent, deterministic placement-readiness gauge on a 0–100% scale. AI is strictly prohibited from altering or grading official scores.
* **Approved Choice: Option A (Standard Balanced Institutional Weights with Neutral Bands)**:
  - **Formula**:
    $$\text{Readiness Score} = (0.50 \times S_{\text{skill}}) + (0.25 \times S_{\text{assess}}) + (0.15 \times S_{\text{profile}}) + (0.10 \times S_{\text{port}})$$
  - **Component 0–100 Normalization Rules**:
    1. **$S_{\text{skill}} \in [0, 100]$ (Skill Benchmark Score)**: Average proficiency ratio across the required skills for the target career role: $\frac{1}{M} \sum_{j=1}^{M} \min(100.0, (\text{StudentScore}_j / \text{BenchmarkScore}_j) \times 100.0)$. (Defaults to 0 if unassessed).
    2. **$S_{\text{assess}} \in [0, 100]$ (Assessment Participation)**: Percentage of required diagnostic tracks completed: $\min(100.0, (\text{Completed Tracks} / \text{Required Tracks}) \times 100.0)$.
    3. **$S_{\text{profile}} \in [0, 100]$ (Profile Completeness)**: 5-item checklist (20 pts each): Target role selected (20), bio completed (20), department/batch set (20), primary skills declared (20), CGPA entered (20).
    4. **$S_{\text{port}} \in [0, 100]$ (Verified Portfolio Items)**: $\min(100.0, \text{Verified Items Count} \times 50.0)$, where 2 verified items yields 100 points.
  - **Neutral Advisory Readiness Bands**:
    * $80–100\%$: **Advanced Milestone** (Advisory guidance: benchmarks achieved for assessed skills; not a hiring guarantee)
    * $60–79\%$: **Intermediate Milestone** (Advisory guidance: progressing; targeted skill gaps identified)
    * $40–59\%$: **Developing Milestone** (Advisory guidance: foundational skills present; further diagnostics recommended)
    * $0–39\%$: **Introductory Milestone** (Advisory guidance: diagnostic assessments or profile completion needed)
  - **Disclaimer**: Readiness scores are strictly formative advisory metrics. They do not predict hiring outcomes or guarantee placement.
  - **Worked Example**:
    - Candidate Aarav: Target role requires React (70% benchmark) and Node.js (70% benchmark). Assessed scores: React = 70% (Ratio 100%), Node.js = 56% (Ratio 80%). $S_{\text{skill}} = (100 + 80)/2 = 90.0$.
    - Completed 1 of 1 required assessment track: $S_{\text{assess}} = 100.0$.
    - Profile checklist completely filled: $S_{\text{profile}} = 100.0$.
    - 1 faculty-verified capstone project: $S_{\text{port}} = \min(100, 1 \times 50) = 50.0$.
    - **Readiness Score** = $(0.50 \times 90.0) + (0.25 \times 100.0) + (0.15 \times 100.0) + (0.10 \times 50.0) = 45.0 + 25.0 + 15.0 + 5.0 = 90.0\%$ (**Advanced Milestone**).
* **Rationale**: Rewards proactive diagnostic completion and profile upkeep while maintaining technical competence as the primary driver.
* **Status**: **Approved (Option A Confirmed by Team)**.

---

### Decision D5: Opportunity Match Calculation & Hard Eligibility Gating
* **Context**: Matching must provide explainable advisory guidance without implying that ineligible students can apply.
* **Approved Choice: Option A (Two-Stage Gating: Binary Gate + Advisory Skill Ratio)**:
  - **Stage 1: Hard Eligibility Gate (Binary `PASS` / `FAIL`)**:
    - Evaluates: `Student.departmentId` $\in$ `Opportunity.allowedDepartments` AND `Student.cgpa` $\ge$ `Opportunity.minCgpa` AND `Student.batchYear` $\in$ `Opportunity.targetBatchYears`.
    - If `FAIL`, application submission is strictly disabled. The student sees an explicit explanation (e.g. "Requires minimum CGPA 7.5; your current CGPA is 7.1").
  - **Stage 2: Advisory Skill Match Score ($0–100\%$)**:
    - Calculated for all listings as advisory guidance using verified assessment scores only:
      $$\text{Skill Match Score} = \sum_{i=1}^{N} \left( w_i \times \min\left(100.0, \frac{\text{Student Assessed Skill Score}_i}{\text{Benchmark Level}_i} \times 100.0\right) \right)$$
      Where $\sum w_i = 1.0$.
    - **Assessed vs Self-Reported vs Unassessed Skills**:
      * Only verified assessment attempt scores (`StudentSkillScore`) are included in the match formula.
      * Self-reported skills in the student profile are labeled as self-reported and do **not** contribute numeric proficiency to official match scores.
      * Unassessed required skills default to $0.0$, generating an explicit skill-gap notice.
  - **Worked Example**:
    - Listing requires Node.js ($w_1 = 0.6$, Benchmark 70%) and PostgreSQL ($w_2 = 0.4$, Benchmark 60%). Criteria: Min CGPA 7.5, Dept: CSE, Batch: 2026.
    - Eligible Student (CSE, CGPA 8.0, Batch 2026): Gate = `PASS`. Assessed scores: Node.js 70% (100% met), PostgreSQL 45% (75% met). Match = $(0.6 \times 100) + (0.4 \times 75) = 90\%$. Result: **Eligible to Apply (90% Skill Match)**.
    - Ineligible Student (ECE, CGPA 7.0, Batch 2027): Gate = `FAIL`. Result: **Ineligible to Apply (Fails CGPA, Department, and Batch Year)**; application button is locked.
* **Rationale**: Prevents corporate recruiter frustration by strictly enforcing institutional placement eligibility criteria while keeping skill matching transparent.
* **Status**: **Approved (Option A Confirmed by Team)**.

---

### Decision D6: Assessment Timer & Diagnostic Engine Execution Rules
* **Context**: Defining assessment runner behavior for screen `S05` and data model `AssessmentAttempt`.
* **Approved Choice: Option A (Strict Server-Enforced Countdown Timer with Auto-Submit)**:
  - Diagnostic assessments enforce a server-recorded start time (`startedAt`) and duration (e.g. 45 minutes).
  - Client runner displays a countdown timer; if the timer reaches 0:00, or if an attempt is submitted after `startedAt + durationMinutes + 1 min grace`, the server locks the attempt and scores whatever answers were saved.
* **Rationale**: Ensures test integrity, standardizes diagnostic benchmarks across student cohorts, and mirrors real-world technical assessment platforms.
* **Status**: **Approved (Option A Confirmed by Team)**.

# SkillBridge API Architecture & Interface Specification

## Document Overview
This document specifies the RESTful API endpoints, request/response contracts, and role-based access control rules for the **SkillBridge** modular monolith backend.

All API routes follow standard conventions:
- Base URL prefix: `/api/v1`
- Content Negotiation: `application/json` (except multipart file upload parameters in Phase 5)
- Authentication: Standard HTTP Bearer Token (`Authorization: Bearer <access_token>`)
- Role Guarding: Enforced via `requireRole(['STUDENT', 'COMPANY', 'ACADEMICIAN', 'COLLEGE_ADMIN'])`
- Consistency: Unified response envelopes and typed error objects.

---

## 1. Global API Conventions & Response Envelopes

### 1.1 Success Envelope
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional human-readable confirmation"
}
```

### 1.2 Paginated Success Envelope
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalRecords": 85,
    "totalPages": 5
  }
}
```

### 1.3 Error Envelope
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_FAILED | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | INELIGIBLE_FOR_OPPORTUNITY | EXTERNAL_SERVICE_ERROR",
    "message": "Descriptive human-readable error explanation",
    "details": [
      { "field": "email", "issue": "Must be a valid college domain email" }
    ]
  }
}
```

---

## 2. API Groups & Access Control Matrix

| API Group Prefix | Primary Domain | Permitted Roles | Key Operations |
|---|---|---|---|
| `/api/v1/auth` | Identity & Session | Public / All | Login, Register, Verify Email, Resend Verification, Password Reset, Token Refresh |
| `/api/v1/students` | Student Workflows | `STUDENT`, `COLLEGE_ADMIN` | Profile completion, target role, dashboard KPIs, applications |
| `/api/v1/companies` | Employer Management | `COMPANY`, `COLLEGE_ADMIN` | Profile, verification submission, applicant screening, interview scheduling |
| `/api/v1/academicians` | Faculty Operations | `ACADEMICIAN`, `COLLEGE_ADMIN` | Expertise profile, advisee cohort, milestone review, mentorship logging |
| `/api/v1/admin` | Institutional Governance | `COLLEGE_ADMIN` | User approval, listing approval, AI question review, institutional analytics |
| `/api/v1/skills-catalogue` | Taxonomy & Benchmarks | All (Read), `COLLEGE_ADMIN` (Write) | Skills, categories, career roles, curriculum mapping |
| `/api/v1/assessments` | MCQ Engine & Scoring | `STUDENT` (Take), `COLLEGE_ADMIN` (Curate) | Diagnostic questions, attempt submission, deterministic scoring |
| `/api/v1/learning` | Educational Roadmap | `STUDENT` (Read/Progress), `COLLEGE_ADMIN` (Manage) | Curated catalogue, gap-directed recommendations, completion tracking |
| `/api/v1/opportunities` | Listings & Search | `STUDENT` (Search), `COMPANY` (Create), `COLLEGE_ADMIN` (Approve) | Opportunity discovery, match score calculation, authoring listings |
| `/api/v1/applications` | Recruitment Lifecycle | `STUDENT` (Apply), `COMPANY` (Review), `COLLEGE_ADMIN` (Audit) | Application with consent, status history, interview coordinates |
| `/api/v1/collaborations` | Academia-Industry | `ACADEMICIAN` (Apply), `COMPANY` (Post), `COLLEGE_ADMIN` (Approve) | Faculty development programs, joint research, expressions of interest |
| `/api/v1/documents` | Cloudinary Storage | `STUDENT` (Upload/View), Authorized `COMPANY` (Permitted) | Signed upload tokens, private signed access links, metadata storage (Phase 5) |
| `/api/v1/ai` | AI Career Gateway | `STUDENT`, `COLLEGE_ADMIN` (Backend Mediated) | Career advisor chat, gap explanation, learning roadmap, question drafting |
| `/api/v1/notifications` | In-App Alerts | Authenticated User (Self) | List notifications, mark read, unread count |
| `/api/v1/health` | Operational Probes | Public (Minimal), `COLLEGE_ADMIN` (Diagnostics) | Health checks and system diagnostic probes |

---

## 3. Detailed Endpoint Contracts

### 3.1 Authentication & Session (`/api/v1/auth`)

#### `POST /api/v1/auth/login`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "email": "student@niet.edu",
    "password": "SecurePassword123!"
  }
  ```
- **Authentication & Account Policy Rules**:
  - Compares password against bcrypt hash.
  - **Email Verification Check**: If `user.isEmailVerified === false`, sign-in is rejected with HTTP `403 Forbidden` (`code: "EMAIL_NOT_VERIFIED"`).
  - **Company Status Check**: If role is `COMPANY`, requires `CompanyProfile.verificationStatus === 'APPROVED'`. If pending, returns HTTP `403 Forbidden` (`code: "COMPANY_PENDING_APPROVAL"`).
  - **Academician Status Check (Decision D3)**: If Option A is selected, if `user.status === 'PENDING_APPROVAL'`, returns HTTP `403 Forbidden` (`code: "FACULTY_PENDING_APPROVAL"`).
  - **Account Status**: If `user.status === 'SUSPENDED'`, returns HTTP `403 Forbidden` (`code: "ACCOUNT_SUSPENDED"`).
- **Browser Session Contract & Token Storage**:
  - **Access Token**: Short-lived (15-minute expiration) returned in the JSON response body (`data.accessToken`). Stored exclusively in ephemeral in-memory authentication state (e.g. in-memory JS closure / auth context variable) and transmitted in subsequent requests via HTTP header `Authorization: Bearer <accessToken>`. It is **never** stored in `localStorage` or `sessionStorage`. Holding access tokens in ephemeral JavaScript memory prevents persistent token theft across browser sessions. However, in-memory tokens remain accessible to any malicious script executing in the page context during an active session; in-memory storage reduces token persistence, but does not eliminate XSS risk.
  - **Refresh Token**: Long-lived (7-day expiration) transmitted exclusively via an `HttpOnly`, `SameSite=Strict`, `Path=/api/v1/auth` cookie (with `Secure` enabled in production HTTPS). The cookie is inaccessible to client JavaScript.
- **Success Response (200 OK)**:
  - Header: `Set-Cookie: refreshToken=7a8b9c...; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800`
  - Body:
    ```json
    {
      "success": true,
      "data": {
        "accessToken": "eyJhbGciOi...",
        "user": {
          "id": "usr_uuid",
          "email": "student@niet.edu",
          "role": "STUDENT",
          "status": "ACTIVE",
          "fullName": "Aarav Sharma"
        }
      }
    }
    ```

#### `POST /api/v1/auth/register/student`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "fullName": "Aarav Sharma",
    "email": "aarav.sharma@niet.edu",
    "studentId": "2022CS045",
    "departmentId": "dept_cse_uuid",
    "batchYear": 2026,
    "password": "SecurePassword123!"
  }
  ```
- **Behavior**: Creates User (`status: ACTIVE`, `isEmailVerified: false`) and StudentProfile. Generates `EmailVerificationToken` (expires in 24 hours) and dispatches verification email (or demo log in local dev). Returns HTTP `201 Created` with notice to verify email. Tokens are **not** issued until email is verified.

#### `POST /api/v1/auth/register/company`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "companyName": "InnoTech Solutions",
    "industrySector": "Cloud Infrastructure",
    "websiteUrl": "https://innotech.io",
    "recruiterName": "Priya Nair",
    "recruiterEmail": "priya.nair@innotech.io",
    "recruiterPhone": "+91-9876543210",
    "headquarters": "Bengaluru, India",
    "password": "RecruiterPassword123!"
  }
  ```
- **Behavior**: Creates User and CompanyProfile (`isEmailVerified: false`, `verificationStatus: PENDING_APPROVAL`). Dispatches verification email.

#### `POST /api/v1/auth/register/academician`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "fullName": "Dr. Ramesh Chandra",
    "email": "r.chandra@niet.edu",
    "employeeId": "FAC-2018-09",
    "departmentId": "dept_cse_uuid",
    "designation": "Associate Professor",
    "password": "FacultyPassword123!"
  }
  ```
- **Behavior**: Creates User and AcademicianProfile. Account activation lifecycle is governed by Decision D3 (Pending Admin Verification vs Instant Active upon email verification).

#### `POST /api/v1/auth/verify-email`
- **Access**: Public
- **Request Body**: `{ "token": "vfy_token_abc123" }`
- **Behavior**: Validates token hash against `EmailVerificationToken`. If token is expired or already used, returns HTTP `400 Bad Request` (`code: "TOKEN_EXPIRED"` or `"INVALID_TOKEN"`). If valid, marks `used: true`, sets `user.isEmailVerified = true`, and returns HTTP `200 OK` confirming email verification.

#### `POST /api/v1/auth/resend-verification`
- **Access**: Public (Rate-limited: max 3 requests per hour per email)
- **Request Body**: `{ "email": "aarav.sharma@niet.edu" }`
- **Behavior**: If user exists and is unverified, generates a new `EmailVerificationToken` and dispatches email. Returns generic success to prevent email enumeration.

#### `POST /api/v1/auth/forgot-password`
- **Access**: Public
- **Request Body**: `{ "email": "aarav.sharma@niet.edu" }`
- **Security & Logging Constraints**:
  - The API response never leaks the reset token or URL.
  - **Production & Staging Rule**: Reset tokens, reset URLs, passwords, and sensitive email payloads are **strictly excluded** from all server logs.
  - **Local Development Only**: When `process.env.NODE_ENV === 'development'` and email credentials are not configured, logs:
    `[LOCAL DEV ONLY - DEMO MODE: Email Not Configured] Password reset URL: http://localhost:5173/reset-password?token=<token>`.
- **Success Response (200 OK)**: `{ "success": true, "message": "Password recovery email dispatched if account exists." }`

#### `POST /api/v1/auth/reset-password`
- **Access**: Public
- **Request Body**: `{ "token": "rst_token_123", "newPassword": "NewSecurePassword123!" }`
- **Behavior**: Verifies token validity and expiration. Updates password hash, marks token used, and invalidates all existing refresh tokens.

#### `POST /api/v1/auth/refresh`
- **Access**: Public (Cookie-authenticated via `refreshToken`)
- **Transport Contract**:
  - **Browser Production Contract**: Refresh tokens are cookie-only. The browser transmits the `refreshToken` cookie automatically (`Cookie: refreshToken=<token>`).
  - **Development / Test Harness Contract**: When `process.env.NODE_ENV === 'development'`, automated API test suites may optionally supply the refresh token in JSON body `{ "refreshToken": "..." }`.
- **CSRF & Origin Defense**:
  - Enforces Origin validation middleware: Requests carrying the refresh cookie must include an `Origin` (or `Referer`) header matching the trusted frontend host (`APP_FRONTEND_URL`). Requests with mismatched or absent origin on cross-site requests are rejected with HTTP `403 Forbidden` (`code: "CSRF_ORIGIN_MISMATCH"`).
- **Behavior & Security Enforcement**:
  - Extracts and SHA-256 hashes the token.
  - Queries `RefreshToken` table in PostgreSQL.
  - **Token-Family Reuse Detection**: If an already-revoked token hash is submitted, token theft is detected: the server immediately revokes all tokens belonging to that `familyId` in PostgreSQL, logs a security audit entry, and returns HTTP `401 Unauthorized` (`code: "TOKEN_REVOKED"`).
  - **Rotation**: If the token is valid and unexpired, marks it `revoked: true`, generates a fresh cryptographically random 256-bit refresh token preserving the same `familyId`, stores `replacedByTokenHash`, and sets a rotated `HttpOnly` cookie.
- **Success Response (200 OK)**:
  - Header: `Set-Cookie: refreshToken=new_rotated_token; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth; Max-Age=604800`
  - Body:
    ```json
    {
      "success": true,
      "data": {
        "accessToken": "eyJhbGciOi..."
      }
    }
    ```

#### `POST /api/v1/auth/logout`
- **Access**: Public / Authenticated (Cookie-authenticated)
- **CSRF & Origin Defense**:
  - Validates `Origin` / `Referer` against whitelisted `APP_FRONTEND_URL` before processing session termination.
- **Behavior**:
  - Extracts `refreshToken` cookie from request.
  - Revokes all active tokens for that session `familyId` in PostgreSQL (`revoked: true`).
  - Clears the cookie in browser using matching Path, SameSite, and Secure attributes by setting `Max-Age=0`.
- **Success Response (200 OK)**:
  - Header: `Set-Cookie: refreshToken=; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth; Max-Age=0`
  - Body:
    ```json
    {
      "success": true,
      "message": "Session terminated successfully."
    }
    ```

---

### 3.2 Student Portal (`/api/v1/students`)

#### `GET /api/v1/students/dashboard`
- **Access**: `STUDENT`
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "readinessIndicator": {
        "score": 90.0,
        "advisoryBand": "Advanced Milestone",
        "disclaimer": "Readiness scores are formative advisory metrics and do not predict hiring or guarantee employment.",
        "inputs": {
          "skillBenchmark": 90.0,
          "assessmentParticipation": 100.0,
          "profileCompleteness": 100.0,
          "verifiedItems": 50.0
        }
      },
      "targetRole": { "id": "role_fsd_uuid", "title": "Full Stack Developer" },
      "topSkillGaps": [
        { "skillId": "sk_docker", "name": "Docker", "currentScore": 40.0, "requiredScore": 75.0, "delta": -35.0 }
      ],
      "activeApplications": [
        { "id": "app_01", "opportunityTitle": "Backend Engineer Intern", "companyName": "InnoTech", "status": "SHORTLISTED" }
      ]
    }
  }
  ```

#### `PUT /api/v1/students/profile`
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "bio": "Third-year Computer Science undergraduate passionate about distributed systems.",
    "cgpa": 8.45,
    "targetRoleId": "role_fsd_uuid",
    "selfReportedSkills": [
      { "skillId": "sk_react", "proficiencyLevel": "INTERMEDIATE" },
      { "skillId": "sk_node", "proficiencyLevel": "BEGINNER" }
    ]
  }
  ```
- **Behavior**: Updates `StudentProfile` and upserts `StudentSelfReportedSkill` records. These user-declared tags are explicitly labeled as self-reported in candidate screening and do **not** contribute to official diagnostic scores or opportunity skill match percentages.
- **Success Response (200 OK)**: Returns updated student profile metadata.

---

### 3.2B Academician Operations (`/api/v1/academicians`)

#### `GET /api/v1/academicians/advisees`
- **Access**: `ACADEMICIAN`
- **Description**: Returns list of student advisees explicitly assigned to this faculty member via `AdviseeAssignment`.
- **Success Response (200 OK)**: Returns array of advisees with readiness scores and last assessment date.

#### `GET /api/v1/academicians/students/:studentId`
- **Access**: `ACADEMICIAN`
- **Authorization Enforcement (Decision D2)**: Verifies caller has an active `AdviseeAssignment` for `studentId`. If unassigned, terminates with HTTP `403 Forbidden` (`code: "UNAUTHORIZED_ADVISEE_ACCESS"`).
- **Success Response (200 OK)**: Returns full student skill profile, verified portfolio items, and assessment history.

#### `GET /api/v1/academicians/department-cohort`
- **Access**: `ACADEMICIAN`
- **Description**: Returns aggregate departmental analytics for the academician's department (average readiness score, top 5 skill gaps, assessment participation rate). Does not return individual student names or private records.
- **Success Response (200 OK)**: Returns cohort aggregate metrics.

---

### 3.3 Assessments & Scoring (`/api/v1/assessments`)

#### `GET /api/v1/assessments/active`
- **Access**: `STUDENT`
- **Query Params**: `?careerRoleId=role_fsd_uuid`
- **Success Response (200 OK)**: Returns published assessment metadata and question count.

#### `POST /api/v1/assessments/:id/start`
- **Access**: `STUDENT`
- **Success Response (201 Created)**: Returns attemptId, server start timestamp, duration in minutes, and questions list (strictly omitting `correctOptionId`).

#### `POST /api/v1/assessments/attempts/:attemptId/submit`
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "responses": [
      { "questionId": "q_01", "selectedOptionId": "B", "timeSpentSeconds": 45 }
    ]
  }
  ```
- **Behavior**: Evaluates answers against stored keys. Records granular `AttemptSkillScore` rows for each skill tested, updates latest aggregated proficiency in `StudentSkillScore`, and recalculates deterministic readiness score.
- **Success Response (200 OK)**: Returns attempt total score, per-skill results, updated readiness indicator, and identified skill gaps.

#### `GET /api/v1/assessments/attempts/history`
- **Access**: `STUDENT` (Self) or `ACADEMICIAN` (Restricted to assigned advisees via `AdviseeAssignment`)
- **Description**: Returns complete chronological history of assessment attempts, including granular per-skill attempt scores (`AttemptSkillScore`), questions attempted vs correct, and timestamps.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "attemptId": "att_01",
        "assessmentTitle": "Full Stack Diagnostic Assessment 2026",
        "completedAt": "2026-11-18T10:30:00Z",
        "totalScore": 85.0,
        "skillScores": [
          { "skillId": "sk_react", "skillName": "React", "scorePercentage": 100.0, "questionsCount": 5, "correctCount": 5 },
          { "skillId": "sk_node", "skillName": "Node.js", "scorePercentage": 75.0, "questionsCount": 4, "correctCount": 3 }
        ]
      }
    ]
  }
  ```

---

### 3.4 Opportunities & Recruitment Lifecycle (`/api/v1/opportunities` & `/api/v1/applications`)

#### `GET /api/v1/opportunities`
- **Access**: Public / Authenticated
- **Role-Aware Response Behavior**:
  - **For `STUDENT`**: Each opportunity item includes personalized match metadata:
    ```json
    {
      "id": "opp_987",
      "title": "Backend Engineer Intern",
      "companyName": "InnoTech",
      "eligibility": {
        "isEligible": true,
        "failedCriteria": []
      },
      "advisorySkillMatch": {
        "matchPercentage": 90.0,
        "assessedMatches": [{ "skillName": "Node.js", "assessedScore": 70.0, "benchmark": 70.0 }],
        "skillGaps": [{ "skillName": "PostgreSQL", "assessedScore": 45.0, "benchmark": 60.0 }]
      }
    }
    ```
  - **For `COMPANY`, `ACADEMICIAN`, `COLLEGE_ADMIN`, or Public**: Returns standard listing specifications, required skills, allowed departments, min CGPA, and deadline, **without** student-specific match scores.

#### `POST /api/v1/applications`
- **Access**: `STUDENT`
- **Phase-Specific Request Body (Phase 3 Core Profile Consent)**:
  ```json
  {
    "opportunityId": "opp_987",
    "profileConsentGranted": true,
    "disclosedProfileFields": [
      "fullName", "email", "department", "batchYear", "cgpa", "assessedSkillScores", "verifiedPortfolioSummary"
    ],
    "consentTextVersion": "v1.0-2026-11"
  }
  ```
  *(Phase 5 Extension: Adds optional `"consentedDocumentIds": ["doc_uuid_1"]` once the Cloudinary document vault is active. In Phase 3, document selection is deferred and document fields are not accepted).*
- **Business Logic & Validation Enforced**:
  1. **Mandatory Explicit Consent**: `profileConsentGranted` must be explicitly `true`. If false, omitted, or null, request terminates with HTTP `400 Bad Request` (`code: "CONSENT_REQUIRED"`). Consent is **never** granted by default.
  2. **Server Allowlist Validation**: The array `disclosedProfileFields` is strictly validated against the server-enforced allowlist:
     `['fullName', 'email', 'department', 'batchYear', 'cgpa', 'assessedSkillScores', 'verifiedPortfolioSummary']`.
     Any attempt to submit unlisted or arbitrary fields results in HTTP `400 Bad Request` (`code: "INVALID_CONSENT_FIELDS"`).
  3. **Hard Eligibility Gate (Decision D5 - Awaiting Team Approval)**: Verifies student satisfies all three mandatory criteria:
     - `Student.departmentId` $\in$ `Opportunity.allowedDepartments`
     - `Student.cgpa` $\ge$ `Opportunity.minCgpa` (if specified)
     - `Student.batchYear` $\in$ `Opportunity.targetBatchYears` (if specified)
     If failing any criterion, returns HTTP `403 Forbidden` (`code: "INELIGIBLE_FOR_OPPORTUNITY"`) with explicit failure reasons. Application creation is strictly blocked.
  4. **Duplicate Prevention**: Verifies student has not already applied to this opportunity (`409 Conflict`).
  5. **Atomic Insertion**: Records `Application` with consent metadata, computes deterministic match score from assessed skills only, records `APPLIED` in `ApplicationStatusHistory`, and dispatches notifications and transactional emails (E8 to student, E9 to recruiter).
- **Success Response (201 Created)**: Returns created application record with `status: "APPLIED"`.

#### `PATCH /api/v1/applications/:id/status`
- **Access**: `COMPANY` or `STUDENT`
- **Listing Ownership Enforcement**: Recruiter must belong to the company that owns the opportunity. Any other recruiter receives HTTP `403 Forbidden`.
- **Permitted State Machine Transitions**:
  - `APPLIED` -> `UNDER_REVIEW` (Recruiter)
  - `UNDER_REVIEW` -> `SHORTLISTED` | `REJECTED` (Recruiter)
  - `SHORTLISTED` -> `INTERVIEW` | `REJECTED` (Recruiter)
  - `INTERVIEW` -> `SELECTED` | `REJECTED` (Recruiter)
  - `APPLIED` | `UNDER_REVIEW` -> `WITHDRAWN` (Student only; withdrawal is locked once shortlisted or scheduled for interview)
- **Document Access Revocation & Signed URL Rules**:
  - **On `WITHDRAWN`**: Recruiter access to student profile details is terminated immediately. All active `DocumentConsentGrant` records for this application transition immediately to `status: 'REVOKED'` (`revokedAt = now()`). Issuance of new signed access URLs is blocked immediately. Previously issued signed download URLs (15-min TTL) may remain usable at the CDN level until cryptographic expiry, unless Cloudinary provider-side CDN asset invalidation is explicitly implemented and verified.
  - **On `REJECTED`**: Document access via the portal is locked immediately (issuance of new signed URLs blocked; `DocumentConsentGrant.status` transitions to `'EXPIRED'`). Recruiter evaluation notes and status audit history (`ApplicationStatusHistory`) are preserved for compliance. Extended post-rejection document access or document retention duration is an open team decision awaiting formal team/compliance approval.
- **Request Body**:
  ```json
  {
    "toStatus": "INTERVIEW",
    "remarks": "Strong technical skill match; moving to technical interview round."
  }
  ```
- **Success Response (200 OK)**: Returns updated application and appends to `ApplicationStatusHistory`. Dispatches in-app notification and email alert.

#### `POST /api/v1/applications/:id/schedule-interview`
- **Access**: `COMPANY` (Must own the opportunity)
- **Request Body**:
  ```json
  {
    "scheduledAt": "2026-11-25T14:30:00Z",
    "durationMinutes": 45,
    "mode": "ONLINE_MEET",
    "meetingUrl": "https://meet.google.com/xyz-abc-pqr",
    "instructions": "Prepare a 10-minute walkthrough of your primary capstone project."
  }
  ```
- **Success Response (201 Created)**: Creates `InterviewSchedule` and notifies the candidate.

---

### 3.5 Cloudinary Document Vault (`/api/v1/documents` - Phase 5)

#### `POST /api/v1/documents/upload-signature`
- **Access**: `STUDENT`
- **Request Body**: `{ "documentType": "RESUME", "fileName": "Aarav_Resume.pdf", "fileSizeBytes": 450000 }`
- **Success Response (200 OK)**: Returns Cloudinary signed upload parameters. Returns HTTP `503 Service Unavailable` if Cloudinary credentials are unset.

#### `GET /api/v1/documents/:id/access-url`
- **Access**: `STUDENT` (Owner) or `COMPANY` (With active `DocumentConsentGrant`)
- **Success Response (200 OK)**: Returns short-lived (15-minute) signed Cloudinary download URL. Returns HTTP `403 Forbidden` if student consent is missing, revoked, or expired.

#### `PATCH /api/v1/documents/consent-grants/:id/revoke`
- **Access**: `STUDENT`
- **Behavior**: Sets `DocumentConsentGrant.status = 'REVOKED'` and records `revokedAt: now()`. Recruiter can no longer generate signed access URLs for that document.

---

### 3.6 AI Career Gateway (`/api/v1/ai`)

#### `POST /api/v1/ai/career-assistant/chat`
- **Access**: `STUDENT`
- **Request Body**:
  ```json
  {
    "conversationId": "conv_99",
    "message": "What should I focus on next to bridge my gap in Docker and PostgreSQL?",
    "includeProfileContext": true
  }
  ```
- **Success Response (200 OK)**: Returns conversational advisory guidance with disclaimer. Falls back to deterministic templates labeled `[DEMO MODE: AI Provider Unreachable]` if API key is unset or rate-limited.

#### `POST /api/v1/ai/resume-feedback` [FUTURE / DEFERRED]
- **Status**: Formally deferred from this semester's release scope. Not implemented in MVP.

#### `POST /api/v1/ai/interview-practice` [FUTURE / DEFERRED]
- **Status**: Formally deferred from this semester's release scope. Not implemented in MVP.

#### `POST /api/v1/ai/admin/draft-questions`
- **Access**: `COLLEGE_ADMIN`
- **Request Body**: `{ "skillId": "sk_pg", "difficulty": "INTERMEDIATE", "count": 3 }`
- **Success Response (201 Created)**: Generates draft questions deposited into `QuestionBank` with status `DRAFT_PENDING_REVIEW`. Drafts **never** appear in student assessments until explicitly reviewed and approved by College Admin in `AD05`.

---

### 3.7 College Admin & Governance (`/api/v1/admin`)

#### `GET /api/v1/admin/analytics/dashboard`
- **Access**: `COLLEGE_ADMIN`
- **Success Response (200 OK)**: Returns institutional KPI totals, departmental skill gaps, and curriculum demand comparison based **strictly on active portal listings**.

#### `PATCH /api/v1/admin/companies/:id/verify`
- **Access**: `COLLEGE_ADMIN`
- **Request Body**: `{ "status": "APPROVED", "remarks": "Credentials verified against university registrar." }`

#### `PATCH /api/v1/admin/opportunities/:id/approve`
- **Access**: `COLLEGE_ADMIN`
- **Request Body**: `{ "status": "APPROVED", "remarks": "Compliant with college stipend policy." }`

---

### 3.8 Operational Health Checks (`/api/v1/health` & `/api/v1/admin/system/health`)

#### `GET /api/v1/health` (Public Health Probe)
- **Access**: Public
- **Description**: Minimal liveness check for reverse proxy and load balancer probes. Does not leak host diagnostics or database versions.
- **Success Response (200 OK)**: `{ "status": "ok" }`

#### `GET /api/v1/admin/system/health` (Protected Diagnostic Probe)
- **Access**: `COLLEGE_ADMIN`
- **Description**: Detailed diagnostic inspection of system components.
- **Success Response (200 OK)**:
  ```json
  {
    "status": "healthy",
    "timestamp": "2026-11-19T22:00:00Z",
    "uptimeSeconds": 14205,
    "database": {
      "status": "connected",
      "activeConnections": 4,
      "maxPool": 20
    },
    "externalServices": {
      "cloudinary": "configured",
      "email": "configured",
      "aiProvider": "configured"
    }
  }
  ```

---

## 4. Transactional Email Event Matrix

SkillBridge treats email as a first-class notification and security channel while enforcing strict data hygiene and fallback resilience:
- **Production & Staging Security Rule**: Sensitive credentials, reset tokens, verification tokens, reset URLs, passwords, and raw email payloads are **never** logged to server logs or included in HTTP responses.
- **Local Development Demo Mode**: When `process.env.NODE_ENV === 'development'` and email credentials are unconfigured, a visibly tagged message is written strictly to the developer terminal console: `[LOCAL DEV ONLY - DEMO MODE: Email Not Configured] ...`.

| Event # | Event Name | Recipient | Triggering Action / Endpoint | Email Subject & Purpose | In-App Fallback & UI Presentation | Production Security & Logging Rule |
|---|---|---|---|---|---|---|
| **E1** | **Account Email Verification** | New User (`STUDENT`, `COMPANY`, `ACADEMICIAN`) | `POST /api/v1/auth/register/*` or `POST /api/v1/auth/resend-verification` | *"Verify your SkillBridge institutional account"* (Contains 24-hr verification link / token). | Screen `G07` displays check-email instructions with a rate-limited "Resend Verification" button. Login remains blocked until verified. | Token and URL excluded from production logs and HTTP responses. Local dev: console output only. |
| **E2** | **Password Recovery** | Account Owner (Any role) | `POST /api/v1/auth/forgot-password` | *"Reset your SkillBridge password"* (Contains 15-minute single-use cryptographic recovery link). | Screen `G06` renders generic confirmation toast ("If this account exists, recovery instructions have been dispatched"). | Reset token and reset URL strictly excluded from production logs and API payloads. Local dev: console output only. |
| **E3** | **Company Verification Decision** | Company Recruiter | College Admin executes `PATCH /api/v1/admin/companies/:id/verify` | *"Your SkillBridge employer account status has been updated"* (Notice of Approval or Rejection with admin remarks). | When recruiter attempts login at `G02` or views `C02`, banner shows verification status (`APPROVED` / `REJECTED`) with admin review remarks. | No credentials logged. Audit row stored in `AuditLog`. |
| **E4** | **Opportunity Listing Decision** | Company Recruiter | College Admin executes `PATCH /api/v1/admin/opportunities/:id/approve` | *"Opportunity listing update: [Title]"* (Notice of Listing Approval or Rejection with admin notes). | `InAppNotification` sent to recruiter. Listing status badge updates in Company Opportunities list (`C03`) and details view (`C05`). | Public listing data only; no sensitive tokens. |
| **E5** | **Application Status Transition** | Student Applicant | Company Recruiter executes `PATCH /api/v1/applications/:id/status` (e.g. `SHORTLISTED`, `SELECTED`, `REJECTED`) | *"Application status update for [Opportunity Title] at [Company Name]"* | `InAppNotification` delivered to student. Status pill updates dynamically in My Applications (`S11`) and dashboard widget (`S01`). | Status changes logged in `ApplicationStatusHistory`. Recruiter private notes are never sent to student. |
| **E6** | **Interview Scheduled** | Student Applicant | Company Recruiter executes `POST /api/v1/applications/:id/schedule-interview` | *"Interview scheduled: [Opportunity Title] with [Company Name]"* (Date, time, mode, meeting link, and candidate prep instructions). | `InAppNotification` delivered immediately. Upcoming interview card rendered on Student Dashboard (`S01`) and Applications table (`S11`). | Meeting links verified against URL patterns. Audit timestamp stored in `InterviewSchedule`. |
| **E7** | **Interview Rescheduled or Cancelled** | Student Applicant | Company Recruiter executes `PATCH /api/v1/applications/:id/interviews/:interviewId` | *"Interview update: [Opportunity Title] interview has been updated/cancelled"* (Revised schedule or cancellation reason). | `InAppNotification` delivered with urgent priority. Interview card updated/cancelled in Student Dashboard (`S01`) and application timeline (`S11`). | Cancellation reason logged in `InterviewSchedule.instructions`. |
| **E8** | **Application Submitted Confirmation** | Student Applicant | `POST /api/v1/applications` | *"Application submitted: [Opportunity Title] at [Company Name]"* (Confirms application receipt and records consented profile fields). | `InAppNotification` delivered to student. Application status appears immediately as `APPLIED` in My Applications (`S11`). | Discloses only the student's own allowlisted profile metadata; audit record stored in `ApplicationStatusHistory`. |
| **E9** | **New Candidate Application Received** | Company Recruiter | `POST /api/v1/applications` | *"New applicant for [Opportunity Title]"* (Notifies recruiter of eligible applicant submission). | `InAppNotification` delivered to company recruiter. Candidate row appears immediately in Applicant Screening Directory (`C06`). | Discloses strictly allowlisted, student-consented profile fields. |

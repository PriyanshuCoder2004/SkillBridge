# SkillBridge System Design Specification & Architectural Package

## Document Overview
This document delivers the comprehensive system design package for **SkillBridge**, an Academia–Industry Collaboration and Career Readiness Portal designed for a single college with multiple academic departments.

This document serves as the visual and technical baseline for system architecture, data models, interaction protocols, and system scaling. It is maintained under `docs/system-design/` as an evolving architectural specification.

---

## 1. High-Level Modular Monolith Architecture

SkillBridge is built as a **Modular Monolith**. All core business domains run within a single deployable Node.js/Express modular monolith codebase (executing in development as a local process and in production across multiple stateless worker processes via PM2 cluster mode) with strict internal domain boundaries and type-safe data access to a single PostgreSQL database.

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (Browser / SPA)"]
        SPA["SkillBridge Frontend (React 18 + TS + Vite + Tailwind)"]
        StudentUI["Student Portal (S01-S12)"]
        CompanyUI["Company Portal (C01-C09)"]
        FacultyUI["Academician Portal (A01-A08)"]
        AdminUI["College Admin Portal (AD01-AD08)"]
        AuthUI["Public & Auth Pages (G01-G09)"]
        SPA --> StudentUI & CompanyUI & FacultyUI & AdminUI & AuthUI
    end

    subgraph SecurityBoundary ["Network & Security Boundary"]
        LB["Reverse Proxy / Nginx (SSL, Rate-Limiting, Gzip)"]
    end

    subgraph ModularMonolith ["SkillBridge Backend (Modular Monolith - Node.js/Express)"]
        Gateway["REST API Router (/api/v1)"]
        AuthModule["Auth & RBAC Module<br/>(JWT, Bcrypt, Session)"]
        StudentModule["Student Domain Module<br/>(Profile, Goals, Readiness)"]
        CompanyModule["Company Domain Module<br/>(Recruitment Pipeline, Postings)"]
        FacultyModule["Academician Module<br/>(Advisees, Milestones, FDPs)"]
        AdminModule["College Admin Module<br/>(Governance, Approvals, Analytics)"]
        AssessmentModule["Assessment Engine<br/>(Deterministic MCQ Scoring)"]
        MatchingModule["Matching Engine<br/>(Deterministic Formula)"]
        DocModule["Document Vault Adapter<br/>(Signed URLs & Consent)"]
        AIModule["AI Gateway Adapter<br/>(Guardrails & Fallback)"]
        NotifModule["In-App Notification Service"]

        Gateway --> AuthModule & StudentModule & CompanyModule & FacultyModule & AdminModule & AssessmentModule & MatchingModule & DocModule & AIModule & NotifModule
        
        DAL["Prisma Data Access Layer (Type-Safe Query Engine & Connection Pool)"]
        AuthModule & StudentModule & CompanyModule & FacultyModule & AdminModule & AssessmentModule & MatchingModule & DocModule & AIModule & NotifModule --> DAL
    end

    subgraph Persistence ["Persistence Layer"]
        PG[("Primary Database (PostgreSQL 15+)<br/>- Single-College Data Isolation<br/>- Relational Integrity & Indexes<br/>- Audit & Status History")]
        DAL --> PG
    end

    subgraph ExternalServices ["External Third-Party Integrations"]
        Cloudinary["Cloudinary Secure Storage<br/>(Private Assets / Signed Access)<br/>[Configured / Live]"]
        LLMProvider["Configured LLM API<br/>(Google Gemini / OpenAI)<br/>[Backend-Only / Demo Fallback]"]
        EmailProvider["Email Provider<br/>(Nodemailer / Resend)<br/>[Optional / Console Log Fallback]"]

        DocModule -->|API Key & Secret| Cloudinary
        AIModule -->|Backend HTTP API| LLMProvider
        AuthModule -.->|Queued Email| EmailProvider
    end

    SPA -->|HTTPS / REST API| LB
    LB --> Gateway
```

---

## 2. System Use Case Diagram (Implemented Features)

The following UML-style Use Case diagram models every implemented capability inside the **SkillBridge Portal** system boundary across its four role-based actors (**Student**, **Company / Recruiter**, **Academician / Faculty**, **College Admin / TPO**) and three external system actors (**Brevo SMTP**, **Cloudinary**, **Google Gemini AI**).

```mermaid
flowchart LR
    %% Primary Human Actors (Left)
    Student(["Student\n(Learner)"])
    Company(["Industry / Company\n(Recruiter)"])
    Academician(["Academician\n(Faculty)"])
    Admin(["College Admin\n(TPO)"])

    %% System Boundary
    subgraph SystemBoundary ["SkillBridge Portal — System Boundary"]
        direction TB

        subgraph AuthUC ["Authentication & Account Management (G01–G09)"]
            UC1(["Register Role Account"])
            UC2(["Verify Email via 6-Digit OTP"])
            UC3(["Sign In / Refresh / Logout"])
            UC4(["Reset Password via OTP"])
        end

        subgraph StudentUC ["Student Skill & Placement Journey (S01–S12)"]
            UC5(["Manage Profile, Target Role & Portfolio"])
            UC6(["Upload Private Resume & Documents"])
            UC7(["Take Timed MCQ Skill Assessment"])
            UC8(["Compute Score, Skill Gaps & Readiness"])
            UC9(["AI Gap Advice, Roadmap & Career Chat"])
            UC10(["Track Learning Roadmap Progress"])
            UC11(["Search & Apply to Opportunities"])
            UC12(["Grant / Revoke Document Consent"])
        end

        subgraph CompanyUC ["Company Recruitment Workflow (C01–C09)"]
            UC13(["Manage Company Profile"])
            UC14(["Create & Manage Opportunity Listings"])
            UC15(["Screen Matched Applicants & Docs"])
            UC16(["Schedule Interviews & Pipeline Status"])
        end

        subgraph FacultyUC ["Academician Oversight & Collaboration (A01–A08)"]
            UC17(["Monitor Advisee Readiness Cohort"])
            UC18(["Review Project Milestones & Mentoring"])
            UC19(["Join Industry Collaborations & EOIs"])
        end

        subgraph AdminUC ["College Admin / TPO Governance (AD01–AD08)"]
            UC20(["Approve Partners & Opportunity Listings"])
            UC21(["Manage Users, Skills & MCQ Bank"])
            UC22(["Draft & Approve AI MCQ Questions"])
            UC23(["View Institutional Analytics & Audits"])
        end
    end

    %% External System Actors (Right)
    Brevo["«system»\nBrevo SMTP"]
    Cloudinary["«system»\nCloudinary Vault"]
    Gemini["«system»\nGoogle Gemini AI"]

    %% Primary Actor Associations
    Student --- UC1
    Student --- UC3
    Student --- UC5
    Student --- UC7
    Student --- UC10
    Student --- UC11

    Company --- UC1
    Company --- UC3
    Company --- UC13
    Company --- UC14
    Company --- UC15

    Academician --- UC1
    Academician --- UC3
    Academician --- UC17
    Academician --- UC18
    Academician --- UC19

    Admin --- UC3
    Admin --- UC20
    Admin --- UC21
    Admin --- UC23

    %% UML <<include>> & <<extend>> Dependencies
    UC1 -.->|"«include»"| UC2
    UC4 -.->|"«extend»"| UC3
    UC6 -.->|"«extend»"| UC5
    UC7 -.->|"«include»"| UC8
    UC9 -.->|"«extend»"| UC8
    UC11 -.->|"«include»"| UC12
    UC16 -.->|"«extend»"| UC15
    UC22 -.->|"«extend»"| UC21

    %% External System Interactions
    UC2 --> Brevo
    UC4 --> Brevo
    UC6 --> Cloudinary
    UC12 --> Cloudinary
    UC15 --> Cloudinary
    UC9 --> Gemini
    UC22 --> Gemini
```

### 2.1 Actor & Use Case Summary Matrix

| Actor | Role / Type | Implemented Use Cases |
|---|---|---|
| **Student** | Primary Actor | Register & OTP verify (`G04`/`G07`), Sign in / password reset (`G02`/`G06`/`G08`), Profile & portfolio (`S02`/`S03`), Private Cloudinary uploads, Timed MCQ diagnostics (`S04`/`S05`), Score & Readiness Index (`S01`/`S06`), Personalized Roadmap (`S07`), AI Career Assistant & gap advice (`S06`/`S12`), Opportunity search, DPDP consent & application tracking (`S08`–`S11`) |
| **Company** | Primary Actor | Corporate onboarding (`G09`/`G07`), Sign in (`G02`), Company profile (`C02`), Opportunity authoring (`C03`–`C05`), Skill-match applicant screening & consented dossier view (`C06`/`C07`), Interview scheduling & recruitment pipeline (`C08`/`C09`) |
| **Academician** | Primary Actor | Faculty onboarding (`G05`), Sign in (`G02`), Faculty profile (`A02`), Advisee cohort readiness monitoring (`A01`/`A03`/`A04`), Project milestone review & mentoring logs (`A05`/`A08`), Industry collaboration & EOI submission (`A06`/`A07`) |
| **College Admin (TPO)** | Primary Actor | Provisioned sign-in (`G02`, no public admin signup), User management (`AD02`), Partner & opportunity approvals (`AD03`/`AD04`), Skill/role/question bank curation & Human-in-the-Loop AI question drafting (`AD05`), Collaboration programs (`AD07`), Institutional analytics & audit logs (`AD01`/`AD06`/`AD08`) |
| **Brevo SMTP** | `«system»` | Dispatches 6-digit OTP verification and password reset emails (`EmailService`) |
| **Cloudinary Vault** | `«system»` | Stores private student resumes/transcripts via signed uploads and time-limited delivery URLs (`CloudinaryService`) |
| **Google Gemini AI** | `«system»` | Powers advisory Career Assistant chat (text + code screenshot), Skill-Gap Explanations, 3-stage Roadmap Guidance, and AI MCQ Question Drafting (`AIService`) |

---

## 3. Role-Based User Flows

### 3.1 Student User Flow
Core Journey: *Assess -> Analyze -> Learn -> Match -> Apply -> Track*

```mermaid
flowchart TD
    Start([User Arrives at G01]) --> Register[Register as Student G04]
    Register --> Login[Login G02]
    Login --> ProfileCheck{Profile Complete?}
    ProfileCheck -- No --> S02[Complete Profile & Select Target Role S02]
    ProfileCheck -- Yes --> Dashboard[Student Dashboard S01]
    S02 --> Dashboard

    Dashboard --> TakeAssessment[Start MCQ Assessment S04/S05]
    TakeAssessment --> SubmitTest[Submit Answers - Deterministic Scoring]
    SubmitTest --> ViewResults[View Skill Gaps & Readiness Score S06]
    
    ViewResults --> LearnRoadmap[Access Learning Roadmap S07]
    ViewResults --> AICoach[Ask AI Career Assistant for Advice S12]
    
    Dashboard --> SearchOpps[Search Approved Opportunities S08]
    SearchOpps --> OppDetails[Inspect Job Details & Match Score S09]
    OppDetails --> ConsentScreen[Grant Document Sharing Consent S10]
    ConsentScreen --> SubmitApp[Submit Application]
    
    SubmitApp --> MyApps[Track Application Timeline S11]
    MyApps --> Interview[Receive Interview Notice & Link]
    MyApps --> Outcome[View Selection / Outcome]
```

### 3.2 Company User Flow
Recruitment Lifecycle: *Onboard -> Post -> Review -> Screen -> Interview -> Decide*

```mermaid
flowchart TD
    C_Start([Employer Arrives]) --> C_Reg[Register Company Profile G09]
    C_Reg --> C_Wait[Status: Pending College Admin Approval]
    C_Wait --> C_Approved{Admin Approved?}
    C_Approved -- Rejected --> C_Fix[Review Admin Remarks & Re-submit]
    C_Approved -- Approved --> C_Dash[Company Dashboard C01]

    C_Dash --> C_Create[Create New Opportunity C04]
    C_Create --> C_OppWait[Opportunity Status: Pending Approval]
    C_OppWait --> C_OppApproved{Admin Approved?}
    C_OppApproved -- Approved --> C_ListingActive[Listing Published to Students C03/C05]

    C_ListingActive --> C_Screen[Screen Applicants Directory C06]
    C_Screen --> C_Dossier[Review Candidate & Consented Documents C07]
    C_Dossier --> C_Action{Candidate Decision}
    C_Action -- Reject --> C_RejectStatus[Mark Rejected & Notify]
    C_Action -- Shortlist --> C_Shortlist[Mark Shortlisted C09]
    C_Shortlist --> C_Schedule[Schedule Interview C08]
    C_Schedule --> C_InterviewOutcome{Interview Result}
    C_InterviewOutcome -- Select --> C_Selected[Mark Selected & Dispatch In-App Notice]
    C_InterviewOutcome -- Reject --> C_RejectStatus
```

### 3.3 Academician User Flow
Mentorship & Collaboration: *Advise -> Review -> Collaborate -> Mentor*

```mermaid
flowchart TD
    A_Start([Faculty Arrives]) --> A_Reg[Register Academician Account G05]
    A_Reg --> A_Verify[Admin Verification]
    A_Verify --> A_Dash[Academician Dashboard A01]
    
    A_Dash --> A_Profile[Update Expertise & Research Interests A02]
    A_Dash --> A_Advisees[Monitor Student Advisees Cohort A03]
    A_Advisees --> A_StudentDetail[Inspect Student Skill Radar & Gaps A04]
    A_StudentDetail --> A_LogMentor[Record Mentoring Advice & Guidance A08]

    A_Dash --> A_Milestone[Review Student Project Milestones A05]
    A_Milestone --> A_Grade[Grade Deliverables & Record Feedback]

    A_Dash --> A_BrowseCollab[Browse Industry Collaboration Programs A06]
    A_BrowseCollab --> A_CollabDetail[Review Program Terms A07]
    A_CollabDetail --> A_SubmitEOI[Submit Expression of Interest EOI]
    A_SubmitEOI --> A_TrackEOI[Track EOI Acceptance Status]
```

### 3.4 College Admin User Flow
Governance & Analytics: *Supervise -> Approve -> Curate -> Align -> Audit*

```mermaid
flowchart TD
    AD_Start([Admin Access]) --> AD_Login[Sign In via Seeded Credentials G02]
    AD_Login --> AD_Dash[College Admin Dashboard AD01]

    AD_Dash --> AD_VerifyComp[Review & Approve Company Partners AD03]
    AD_Dash --> AD_VerifyOpp[Review & Approve Opportunity Listings AD04]
    
    AD_Dash --> AD_Catalogue[Curate Skills Taxonomy & MCQ Bank AD05]
    AD_Catalogue --> AD_AIQuestions[Review & Approve AI-Drafted Questions]
    
    AD_Dash --> AD_Users[Manage Students, Faculty, & Roles AD02]
    
    AD_Dash --> AD_Programs[Oversee Faculty-Industry Programs AD07]
    
    AD_Dash --> AD_Analytics[Inspect Institutional Analytics AD06]
    AD_Analytics --> AD_Curriculum[Analyze Curriculum vs Industry Skill Demand]
    AD_Analytics --> AD_ExportCSV[Export Standardized CSV Reports]

    AD_Dash --> AD_Settings[College Settings & System Audit Logs AD08]
```

---

## 4. Database Entity Relationship (ER) Diagram

```mermaid
erDiagram
    COLLEGE ||--o{ DEPARTMENT : contains
    COLLEGE ||--o{ USER : enrolls
    COLLEGE ||--o{ OPPORTUNITY : scopes
    COLLEGE ||--o{ AUDIT_LOG : tracks

    DEPARTMENT ||--o{ COURSE : offers
    DEPARTMENT ||--o{ STUDENT_PROFILE : belongs
    DEPARTMENT ||--o{ ACADEMICIAN_PROFILE : employs

    USER ||--o| STUDENT_PROFILE : identifies
    USER ||--o| COMPANY_PROFILE : identifies
    USER ||--o| ACADEMICIAN_PROFILE : identifies
    USER ||--o| COLLEGE_ADMIN_PROFILE : identifies
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ IN_APP_NOTIFICATION : receives

    CAREER_ROLE ||--o{ ROLE_SKILL_REQUIREMENT : defines
    SKILL_CATEGORY ||--o{ SKILL : classifies
    SKILL ||--o{ ROLE_SKILL_REQUIREMENT : required_in
    SKILL ||--o{ COURSE_SKILL_MAPPING : taught_in
    COURSE ||--o{ COURSE_SKILL_MAPPING : maps_to
    SKILL ||--o{ QUESTION_BANK : tests
    SKILL ||--o{ STUDENT_SKILL_SCORE : measures
    SKILL ||--o{ RESOURCE_SKILL_MAPPING : referenced_by

    STUDENT_PROFILE ||--o{ ASSESSMENT_ATTEMPT : takes
    ASSESSMENT_ATTEMPT ||--o{ QUESTION_RESPONSE : contains
    QUESTION_BANK ||--o{ QUESTION_RESPONSE : answered_for
    STUDENT_PROFILE ||--o{ STUDENT_SKILL_SCORE : achieves
    STUDENT_PROFILE ||--o{ PORTFOLIO_ITEM : produces
    STUDENT_PROFILE ||--o{ DOCUMENT : uploads
    STUDENT_PROFILE ||--o{ APPLICATION : submits
    STUDENT_PROFILE ||--o{ OPPORTUNITY_BOOKMARK : bookmarks
    STUDENT_PROFILE ||--o{ STUDENT_LEARNING_PROGRESS : tracks

    LEARNING_RESOURCE ||--o{ RESOURCE_SKILL_MAPPING : tags
    LEARNING_RESOURCE ||--o{ STUDENT_LEARNING_PROGRESS : undertaken

    COMPANY_PROFILE ||--o{ OPPORTUNITY : publishes
    COMPANY_PROFILE ||--o{ COLLABORATION_PROGRAM : sponsors
    
    OPPORTUNITY ||--o{ OPPORTUNITY_REQUIRED_SKILL : requires
    OPPORTUNITY ||--o{ APPLICATION : receives
    OPPORTUNITY ||--o{ OPPORTUNITY_BOOKMARK : bookmarked_by

    APPLICATION ||--o{ APPLICATION_STATUS_HISTORY : records
    APPLICATION ||--o{ INTERVIEW_SCHEDULE : schedules
    APPLICATION ||--o{ DOCUMENT_CONSENT_GRANT : authorizes
    DOCUMENT ||--o{ DOCUMENT_CONSENT_GRANT : shared_under

    COLLABORATION_PROGRAM ||--o{ EXPRESSION_OF_INTEREST : receives
    ACADEMICIAN_PROFILE ||--o{ EXPRESSION_OF_INTEREST : submits
```

---

## 5. API Flow Diagrams

### 5.1 Registration & Authentication Flow
```mermaid
sequenceDiagram
    autonumber
    actor User as Prospective User
    participant Client as Frontend SPA (G02/G04/G05/G09)
    participant API as Auth Controller (/api/v1/auth)
    participant Service as AuthService
    participant DB as PostgreSQL
    participant Email as Email Provider (Pluggable)

    %% Registration
    User->>Client: Submit Registration Form (Name, Email, Role, Password)
    Client->>API: POST /api/v1/auth/register/:role
    API->>Service: Validate payload via Zod Schema
    Service->>DB: Check unique email & roll/employee ID
    alt Duplicate Found
        DB-->>Service: Record exists
        Service-->>Client: 409 Conflict ("Email already registered")
    else Unique Validated
        Service->>Service: Hash password via Bcrypt (saltRounds = 12)
        Service->>DB: Create User (isEmailVerified: false) + RoleProfile
        Service->>DB: Create EmailVerificationToken (24h TTL)
        opt Email Service Active
            Service-)Email: Dispatch Verification Link (or console log in local dev)
        end
        Service-->>Client: 201 Created ("Registration successful; check email to verify")
        Client->>User: Route to Check Email Screen (G07)
    end

    %% Email Verification
    User->>Client: Click Verification Link or Submit Token (G07)
    Client->>API: POST /api/v1/auth/verify-email { token }
    API->>DB: Validate token hash & expiration; set isEmailVerified = true
    API-->>Client: 200 OK ("Email verified successfully")

    %% Authenticated Login
    User->>Client: Enter Email & Password on Login (G02)
    Client->>API: POST /api/v1/auth/login { email, password }
    API->>API: Validate Origin / Referer header against whitelisted frontend origin
    API->>Service: Verify password against Bcrypt hash
    Service->>DB: Check isEmailVerified === true & account status ACTIVE
    alt Unverified Email or Pending Approval
        Service-->>Client: 403 Forbidden ("Email not verified" or "Pending Admin Approval")
    else Active & Verified
        Service->>Service: Sign Access Token JWT (15-min TTL)
        Service->>DB: Generate & persist RefreshToken with new familyId (7-day TTL)
        Service-->>Client: 200 OK [JSON Body: accessToken, user] + [Set-Cookie: refreshToken; HttpOnly; SameSite=Strict; Secure; Path=/api/v1/auth]
        Client->>Client: Store accessToken in ephemeral in-memory state (never localStorage/sessionStorage)
        Client->>User: Redirect to Role Dashboard (S01 / C01 / A01 / AD01)
    end
```

### 5.2 Skill Assessment & Deterministic Scoring Flow
```mermaid
sequenceDiagram
    autonumber
    actor Student as Authenticated Student
    participant Client as Frontend SPA (S04/S05/S06)
    participant API as Assessment Controller
    participant Engine as Scoring Engine (Deterministic)
    participant DB as PostgreSQL

    Student->>Client: Click "Start Assessment" (S04)
    Client->>API: POST /api/v1/assessments/:id/start
    API->>DB: Fetch published MCQ questions (Exclude correctOptionId)
    API->>DB: Create AssessmentAttempt (status = IN_PROGRESS)
    API-->>Client: Return attemptId + questions list + duration timer
    Client->>Student: Display Question Runner with Timer (S05)
    Student->>Client: Answer questions & click "Submit"
    Client->>API: POST /api/v1/assessments/attempts/:attemptId/submit { responses }
    
    API->>DB: Retrieve official answer keys for question IDs
    API->>Engine: Deterministically evaluate answers (Score = Correct / Total)
    Engine->>Engine: Compute per-skill proficiency percentages
    Engine->>Engine: Compute new Placement-Readiness Indicator
    
    API->>DB: Update AssessmentAttempt (status = SUBMITTED, totalScore)
    API->>DB: Upsert StudentSkillScore for each tested skill
    API->>DB: Update StudentProfile (readinessScore)
    API-->>Client: 200 OK { totalScore, skillScores, readinessScore, skillGaps }
    Client->>Student: Display Diagnostic Results & Gaps (S06)
```

### 5.3 Opportunity Application with Student Profile Consent Flow (Phase 3 Core)
*(Note: Staged implementation: Phase 3 strictly enforces explicit profile-field consent `profileConsentGranted: true` with allowlisted `disclosedProfileFields`; binary file uploads, document selection, and `DocumentConsentGrant` are introduced exclusively in Phase 5 once the Cloudinary vault is active).*
```mermaid
sequenceDiagram
    autonumber
    actor Student as Authenticated Student
    participant Client as Frontend SPA (S09/S10)
    participant API as Application Controller
    participant Engine as Matching Engine
    participant DB as PostgreSQL
    participant Email as Email Service
    participant Recruiter as Company Recruiter

    Student->>Client: Review Opportunity Details (S09) & Click "Apply"
    Client->>Student: Open Consent Modal (S10) - Explicit Profile Field Disclosure
    Student->>Client: Check explicit consent checkbox & Confirm
    Client->>API: POST /api/v1/applications { opportunityId, profileConsentGranted: true, disclosedProfileFields, consentTextVersion }
    
    API->>API: Validate disclosedProfileFields against server allowlist
    API->>DB: Verify Opportunity is APPROVED, ACTIVE, & deadline valid
    API->>DB: Verify Student has not already applied (prevents duplicate)
    API->>DB: Check hard eligibility gate (Department, CGPA, Target Batch Year)
    alt Ineligible Candidate (Gate FAIL)
        API-->>Client: 403 Forbidden ("Ineligible for opportunity: criterion failure")
    else Eligible Candidate (Gate PASS)
        API->>Engine: Compute deterministic Match Score (% match from assessed skills only)
        
        API->>DB: Transaction Begin
        API->>DB: Insert Application (opportunityId, studentId, matchScore, profileConsentGranted: true, disclosedProfileFields, consentTextVersion, status = APPLIED)
        API->>DB: Insert ApplicationStatusHistory (toStatus = APPLIED)
        API->>DB: Insert InAppNotification for Recruiter ("New applicant received")
        API->>DB: Insert InAppNotification for Student ("Application submitted confirmation")
        API->>DB: Transaction Commit

        opt Transactional Email Active
            API-)Email: Dispatch Email E9 to Recruiter (New applicant alert)
            API-)Email: Dispatch Email E8 to Student (Submission receipt & consent copy)
        end
        
        API-->>Client: 201 Created { applicationId, status: "APPLIED" }
        Client->>Student: Display Application Submitted Confirmation (S11)
        Recruiter->>API: GET /api/v1/companies/applicants
        API-->>Recruiter: Returns applicant with permitted consented profile data only
    end
```

### 5.4 Secure Document Upload & Private Access Flow
```mermaid
sequenceDiagram
    autonumber
    actor Student as Student
    participant Client as Frontend SPA (S03)
    participant API as Document Controller
    participant Cloudinary as Cloudinary CDN
    participant DB as PostgreSQL
    actor Recruiter as Company Recruiter

    Student->>Client: Select resume.pdf (<= 5MB)
    Client->>API: POST /api/v1/documents/upload-signature { documentType, fileName }
    alt Cloudinary Unconfigured
        API-->>Client: 503 Service Unavailable ("Storage unavailable")
    else Cloudinary Configured
        API->>API: Generate cryptographic signature & timestamp using API Secret
        API-->>Client: Return { signature, timestamp, apiKey, publicId, folder }
        Client->>Cloudinary: Direct POST upload with signature (type: "private")
        Cloudinary-->>Client: Upload Success { public_id, bytes, format }
        Client->>API: POST /api/v1/documents/confirm { publicId, format, sizeBytes }
        API->>DB: Insert Document record (isPrivate: true, studentId)
        API-->>Client: 201 Created (Document saved to vault)
    end

    Note over Recruiter, API: Recruiter requests consented document access (Phase 5)
    Recruiter->>API: GET /api/v1/documents/:id/access-url
    API->>DB: Check if Recruiter owns an Opportunity where Student applied AND active DocumentConsentGrant exists
    alt Consent Absent, Revoked, Application Withdrawn, or Rejected
        API-->>Recruiter: 403 Forbidden ("Access blocked: Document consent revoked, application withdrawn, or application rejected")
        Note over API: Generation of new signed access URLs is blocked immediately.
    else Active Application & Valid Grant Verified
        API->>Cloudinary: Generate signed short-lived delivery URL (Expires in 15 mins)
        Note over Cloudinary: Previously issued signed URLs remain usable at CDN edge until 15-min expiry timestamp elapses unless provider invalidation is configured.
        API-->>Recruiter: 200 OK { downloadUrl }
        Recruiter->>Cloudinary: Fetch private PDF via signed URL
    end
```

### 5.5 AI Career Assistant Flow with Guardrails & Fallback
*(Note: Scope limited to approved basic advisory AI: career chat S12, gap explanation S06, roadmap sequencing S07, and admin question drafting AD05 with mandatory human review. Resume Feedback and Mock Interview practice features are formally deferred from this semester's scope).*
```mermaid
sequenceDiagram
    autonumber
    actor Student as Student
    participant Client as Frontend SPA (S12)
    participant API as AI Controller
    participant DB as PostgreSQL
    participant LLM as External LLM API (Gemini / OpenAI)

    Student->>Client: Type question ("How can I improve my Docker score?")
    Client->>API: POST /api/v1/ai/career-assistant/chat { message, conversationId }
    
    API->>DB: Fetch permitted student context (Skill scores, target role, roadmap gaps)
    API->>API: Construct system prompt with strict guardrails:
    Note over API: "You are an advisory career assistant. You do NOT make hiring decisions.<br/>Recommend resources from SkillBridge catalogue only."
    
    alt LLM API Key Missing or Provider Error (429/500)
        API->>API: Activate Graceful Fallback Template Engine
        API-->>Client: 200 OK { reply: "[Demo Mode Advisory] Your Docker gap is 35%. Review module...", isAiGenerated: false, isDemoFallback: true }
    else LLM Healthy
        API->>LLM: Send completion request with system prompt & context
        LLM-->>API: Streamed / completed response
        API->>API: Sanitize response & verify no hallucinated hiring guarantees
        API-->>Client: 200 OK { reply: responseText, isAiGenerated: true, isDemoFallback: false }
    end
    Client->>Student: Display response with "[Advisory AI]" tag
```

---

## 6. Security, Privacy, Consent & Resilience Architecture

### 6.1 Authentication & Session Lifecycle
- **Dual-Token Architecture**: Implements stateless JSON Web Tokens (JWT) with strict transport boundaries:
  - `AccessToken`: Short-lived (15-minute validity), carries `{ userId, role, collegeId, status }`. Stored exclusively in ephemeral in-memory JavaScript authentication state (never in `localStorage` or `sessionStorage`). In-memory storage reduces persistent token exposure across browser sessions, but remains accessible to any malicious script executing in the active page context; it does not eliminate XSS risk.
  - `RefreshToken`: Long-lived (7-day validity), cryptographically random 256-bit string, transmitted exclusively via an `HttpOnly`, `SameSite=Strict`, `Path=/api/v1/auth` cookie (with `Secure` enabled in production HTTPS). Stored hashed in PostgreSQL with token-family tracking (`familyId`, `replacedByTokenHash`).
- **CSRF Defense**: Origin and Referer header validation is strictly enforced on all cookie-authenticated endpoints under `/api/v1/auth` (`/refresh` and `/logout`). Requests from unwhitelisted origins are rejected with HTTP `403 Forbidden`.
- **Token-Family Reuse Detection**: If an already-revoked refresh token is submitted, token theft is detected: all tokens associated with that `familyId` are immediately revoked in PostgreSQL.
- **Revocation**: Logout (`POST /api/v1/auth/logout`) or password reset immediately revokes the session `familyId` records in PostgreSQL and clears the browser cookie using matching Path (`/api/v1/auth`), SameSite (`Strict`), and Secure attributes with `Max-Age=0`.

### 6.2 Role Permissions & Institutional Isolation
- **Institutional Scoping**: Every API handler validates `req.collegeId == resource.collegeId`. Cross-college leakage is impossible by design.
- **Role Isolation**: Strict middleware guards (`requireRole(['STUDENT'])`, `requireRole(['COMPANY'])`, etc.) terminate unauthorized requests with `403 Forbidden`.
- **Administrative Provisioning**: The `COLLEGE_ADMIN` account cannot be created via public registration. It is seeded once during college provisioning.

### 6.3 Document Privacy, Signed URLs & Access Revocation Architecture
- Resumes and transcripts uploaded by students are classified as **Private Protected Assets** and stored in Cloudinary authenticated storage (Phase 5).
- A company recruiter cannot view or download a student's documents unless:
  1. The student submitted an application to an active listing owned by that company.
  2. The student explicitly selected that document during the S10 Consent step in Phase 5.
  3. A corresponding active row exists in `DocumentConsentGrant`.
- **Signed URL Issuance & Immediate Blocking**:
  - Valid requests receive a short-lived (15-minute) signed Cloudinary delivery URL.
  - When consent is revoked, an application is withdrawn (`WITHDRAWN`), or an application is rejected (`REJECTED`), the backend **immediately blocks the generation or issuance of any new signed access URLs**.
  - Previously issued signed URLs may remain usable at the CDN level until their 15-minute cryptographic expiry timestamp elapses, unless Cloudinary provider-side CDN asset invalidation is explicitly implemented and verified.
- **Rejection Document Access & Retention Boundary**:
  - Upon application rejection, document access via the portal is locked immediately (no new signed URLs issued).
  - Recruiter evaluation notes and application status audit history are retained for compliance.
  - Any extended post-rejection document access or document retention duration is an open team decision awaiting formal team/compliance approval.

### 6.4 External Service Resilience & Graceful Degradation
- **Cloudinary Unavailable**: If Cloudinary credentials are absent or the service fails, the document vault displays a descriptive "File Storage Unavailable" notice. The system refuses to record broken uploads.
- **LLM API Unavailable**: If Gemini/OpenAI rate-limits or fails, the AI gateway serves deterministic advisory templates clearly marked as `[Demo Fallback]`. Core features (MCQ testing, skill gap calculation, placement readiness scores) remain 100% operational because they are calculated using deterministic math in Node.js, not AI.
- **Email Service Unavailable**: If SMTP/Resend fails, recovery tokens are logged to the backend console in development mode, and users are notified that in-app alerts are active.

---

## 7. System Evolution & Staged Growth Roadmap

Treating system design as an ongoing engineering requirement, SkillBridge is architected across three distinct development stages.

```
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+
|                                  SYSTEM SCALING & GROWTH STAGES                                           |
+───────────────────────────────────────────────────────────────────────────────────────────────────────────+

STAGE 1: Local Development Environment (Single Developer Workstation)
┌────────────────────────────────────────────────────────┐
│ - Frontend: Vite Dev Server (localhost:5173)           │
│ - Backend: Express Modular Monolith (localhost:5000)   │
│ - Database: Local PostgreSQL 15 / Docker (5432)        │
│ - Storage & AI: Mock / Local stubs or live test keys   │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
STAGE 2: Initial Single-Instance Production (Single College, ~5,000 Students)
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│ Host: Single Cloud VM / Container Instance (Linux, 4 vCPU, 8GB RAM)                       │
│                                                                                           │
│   [Nginx Reverse Proxy]                                                                   │
│   ├── SSL Termination (Let's Encrypt)                                                     │
│   ├── Static Asset Caching (Frontend SPA Build)                                           │
│   └── Gzip Compression & API Rate Limiting                                                │
│             │                                                                             │
│             ▼                                                                             │
│   [Node.js Express Modular Monolith API (PM2 Cluster Mode - 4 worker processes)]          │
│   ├── In-process domain modules (Auth, Student, Company, Assessment, Opportunity)         │
│   ├── Shared internal Prisma connection pool (max 20 connections)                         │
│   └── Stateless JWT token validation                                                      │
│             │                               │                           │                 │
│             ▼                               ▼                           ▼                 │
│   [Managed PostgreSQL 15+]       [Cloudinary Secure CDN]       [Configured LLM Adapter]   │
│   - Single DB, daily backups     - Private mode storage        - Backend-only advisory    │
│   - WAL archiving for PITR       - Signed URLs & consent       - Model agnostic           │
└───────────────────────────────────────────────────────────────────────────────────────────┘
                           │
                           ▼ (Trigger: Concurrent campus drive users > 1,500 or DB CPU > 75%)
STAGE 3: Multi-Instance Horizontal Scale & High Concurrency (Planned Architecture)
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│ Cloud VPC Architecture (e.g. AWS / DigitalOcean / GCP)                                    │
│                                                                                           │
│                    [Cloud Load Balancer (AWS ALB / Nginx Plus)]                           │
│                    ├── Round-robin distribution                                           │
│                    └── Continuous health probes (/api/v1/health)                          │
│                                      │                                                    │
│            ┌────────────────────────┼────────────────────────┐                            │
│            ▼                        ▼                        ▼                            │
│   [API Container 1]        [API Container 2]        [API Container N]                     │
│   (Stateless Express)      (Stateless Express)      (Stateless Express)                   │
│            │                        │                        │                            │
│            └────────────────────────┼────────────────────────┘                            │
│                                     │                                                     │
│            ┌────────────────────────┴────────────────────────┐                            │
│            ▼                                                 ▼                            │
│   [Redis 7 In-Memory Cluster]                       [PostgreSQL Primary (Write Node)]     │
│   ├── Shared JWT revocation blacklist               ├── ACID transactions & mutations     │
│   ├── Distributed rate limiting (express-rate-limit)└── Streaming replication (WAL)       │
│   └── BullMQ background job queues (Email, AI)                       │                    │
│                                                                      ▼                    │
│                                                     [PostgreSQL Read Replica(s)]          │
│                                                     └── Read queries, analytics, search   │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

### Growth Stage Comparison & Trade-Off Matrix

| Dimension | Stage 1: Local Development | Stage 2: Initial Single-Instance | Stage 3: Multi-Instance Scale |
|---|---|---|---|
| **Target Scale** | 1–5 users (Development team) | Up to 1,000 concurrent students / campus drive | 5,000+ simultaneous students / multiple colleges |
| **Identified Bottleneck** | Local environment inconsistencies. | Single CPU core saturation during batch assessment submissions. | Database connection pool exhaustion and read query latency on analytics. |
| **Proposed Solution** | Docker Compose + Prisma seed script. | PM2 cluster mode (multi-worker) + Nginx reverse proxy. | Cloud Load Balancer + Multiple stateless API containers + Redis cache + PostgreSQL Read Replica. |
| **Benefit** | Instant zero-config developer onboarding. | 4x throughput boost; handles college placement drives cleanly with zero code refactoring. | Linear horizontal compute scaling; zero-downtime rolling deployments; 80% lower DB read load. |
| **Operational Overhead** | $0/month. | $20–$50/month (Basic cloud VPS + managed PostgreSQL). | $150–$350/month (VPC, ALB, multi-container instances, Redis cluster, managed replica DB). |
| **Implementation Status** | **TARGET FOR DEV** | **TARGET FOR V1 RELEASE** | **FUTURE PLANNED ARCHITECTURE** |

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

## 2. System Use Case Diagram (4 Core Roles)

The Use Case diagram below shows all core implemented features inside the **SkillBridge Portal** across its **4 actors**: **Student**, **Company**, **Academician**, and **College Admin**.

```mermaid
flowchart LR
    %% 2 Actors on Left
    Student[["Actor: Student"]]
    Academician[["Actor: Academician / Faculty"]]

    subgraph SystemBoundary ["SkillBridge Portal (System Boundary)"]
        direction TB

        subgraph StudentPortal ["Student Portal"]
            direction LR
            S1(["Register, OTP Verify & Sign In"])
            S2(["Profile & Upload Resume"])
            S3(["Take MCQ Assessments"])
            S4(["Score & Readiness Index"])
            S5(["AI Chat & Roadmap"])
            S6(["Browse & Apply for Jobs"])
            S7(["Document Sharing Consent"])
        end

        subgraph FacultyPortal ["Academician / Faculty Portal"]
            direction LR
            F1(["Register & Sign In"])
            F2(["Track Advisee Readiness"])
            F3(["Review Project Milestones"])
            F4(["Record Mentoring Feedback"])
            F5(["Join Industry Collaborations"])
        end

        subgraph CompanyPortal ["Company / Recruiter Portal"]
            direction LR
            C5(["Schedule Interviews & Offer"])
            C4(["Screen Matched Applicants"])
            C3(["Post Jobs & Internships"])
            C2(["Manage Company Profile"])
            C1(["Register, OTP Verify & Sign In"])
        end

        subgraph AdminPortal ["College Admin / TPO Portal"]
            direction LR
            A5(["Draft & Approve AI Questions"])
            A4(["Manage Skills & MCQ Bank"])
            A6(["View Analytics & Audit Logs"])
            A3(["Manage Users & Roles"])
            A2(["Approve Companies & Jobs"])
            A1(["Admin Sign In"])
        end
    end

    %% 2 Actors on Right
    Company[["Actor: Company / Recruiter"]]
    Admin[["Actor: College Admin / TPO"]]

    %% Left Actors -> Use Cases
    Student --- S1
    Student --- S2
    Student --- S3
    Student --- S5
    Student --- S6
    S3 -.->|"«include»"| S4
    S5 -.->|"«extend»"| S4
    S6 -.->|"«include»"| S7

    Academician --- F1
    Academician --- F2
    Academician --- F3
    Academician --- F4
    Academician --- F5

    %% Use Cases -> Right Actors
    C1 --- Company
    C2 --- Company
    C3 --- Company
    C4 --- Company
    C5 -.->|"«extend»"| C4

    A1 --- Admin
    A2 --- Admin
    A3 --- Admin
    A4 --- Admin
    A6 --- Admin
    A5 -.->|"«extend»"| A4
```

### 2.1 Easy Role-by-Role Explanation

| Actor | Main Purpose in SkillBridge | Key Actions |
|---|---|---|
| **1. Student** | Build skills & apply to jobs | Sign up with 6-digit email OTP, update profile & upload documents, take MCQ tests, check Readiness Score & Skill Gaps, use AI Career Assistant & Learning Roadmap, and apply to opportunities with document sharing consent. |
| **2. Company** | Hire skilled campus talent | Register & maintain company profile (approved by Admin), post internships/jobs, view matched applicants & consented resumes, shortlist candidates, and schedule interviews. |
| **3. Academician** | Guide & evaluate students | Sign in as faculty, monitor advisee students' readiness scores & skill gaps, review/grade student project milestones, log mentoring feedback, and express interest in industry collaborations/FDPs. |
| **4. College Admin** | Govern & monitor the campus | Sign in via provisioned admin account, approve registered companies & job postings, manage users, curate skills/MCQ question banks, review & approve AI-drafted questions, and track placement analytics & audit logs. |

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

Only the **actively used PostgreSQL/Prisma models** in `server/src/` (`server/prisma/schema.prisma`) are modeled below, organized into three clean, readable domain diagrams with exact primary keys (`PK`), foreign keys (`FK`), unique keys (`UK`), and core fields.

### 4.1 Identity, Institution & Role Profiles

```mermaid
erDiagram
    COLLEGE {
        string id PK
        string name
        string code UK
        string domain
    }

    DEPARTMENT {
        string id PK
        string collegeId FK
        string name
        string code
    }

    USER {
        string id PK
        string collegeId FK
        string email UK
        string passwordHash
        UserRole role
        boolean isEmailVerified
        UserStatus status
    }

    EMAIL_VERIFICATION_TOKEN {
        string id PK
        string userId FK
        string tokenHash UK
        datetime expiresAt
        boolean used
    }

    PASSWORD_RESET_TOKEN {
        string id PK
        string userId FK
        string tokenHash UK
        datetime expiresAt
        boolean used
    }

    REFRESH_TOKEN {
        string id PK
        string userId FK
        string familyId
        string tokenHash UK
        boolean revoked
        datetime expiresAt
    }

    STUDENT_PROFILE {
        string id PK
        string userId FK
        string departmentId FK
        string targetRoleId FK
        string studentId
        string fullName
        int batchYear
        float cgpa
        float readinessScore
    }

    COMPANY_PROFILE {
        string id PK
        string userId FK
        string companyName
        string recruiterName
        VerificationStatus verificationStatus
    }

    ACADEMICIAN_PROFILE {
        string id PK
        string userId FK
        string departmentId FK
        string employeeId
        string fullName
        string designation
    }

    COLLEGE_ADMIN_PROFILE {
        string id PK
        string userId FK
        string fullName
        string designation
    }

    COLLEGE ||--o{ DEPARTMENT : contains
    COLLEGE ||--o{ USER : enrolls
    DEPARTMENT ||--o{ STUDENT_PROFILE : belongs_to
    DEPARTMENT ||--o{ ACADEMICIAN_PROFILE : employs

    USER ||--o| STUDENT_PROFILE : has_profile
    USER ||--o| COMPANY_PROFILE : has_profile
    USER ||--o| ACADEMICIAN_PROFILE : has_profile
    USER ||--o| COLLEGE_ADMIN_PROFILE : has_profile
    USER ||--o{ EMAIL_VERIFICATION_TOKEN : verifies_via
    USER ||--o{ PASSWORD_RESET_TOKEN : resets_via
    USER ||--o{ REFRESH_TOKEN : owns_session
```

### 4.2 Skills, Assessments & Learning Roadmaps

```mermaid
erDiagram
    SKILL_CATEGORY {
        string id PK
        string name UK
    }

    SKILL {
        string id PK
        string categoryId FK
        string name UK
    }

    CAREER_ROLE {
        string id PK
        string departmentId FK
        string title UK
    }

    ROLE_SKILL_REQUIREMENT {
        string id PK
        string careerRoleId FK
        string skillId FK
        float weight
        float benchmarkScore
    }

    ASSESSMENT {
        string id PK
        string collegeId FK
        string careerRoleId FK
        string title
        int durationMinutes
        int totalQuestions
        AssessmentStatus status
    }

    QUESTION_BANK {
        string id PK
        string assessmentId FK
        string skillId FK
        string questionText
        string correctOptionId
        QuestionStatus status
        boolean isAiGenerated
    }

    ASSESSMENT_ATTEMPT {
        string id PK
        string studentId FK
        string assessmentId FK
        float totalScore
        AttemptStatus status
        datetime completedAt
    }

    QUESTION_RESPONSE {
        string id PK
        string attemptId FK
        string questionId FK
        string selectedOptionId
        boolean isCorrect
    }

    ATTEMPT_SKILL_SCORE {
        string id PK
        string attemptId FK
        string skillId FK
        int questionsCount
        int correctCount
        float scorePercentage
    }

    STUDENT_SKILL_SCORE {
        string id PK
        string studentId FK
        string skillId FK
        float score
        datetime lastAssessedAt
    }

    LEARNING_RESOURCE {
        string id PK
        string title
        string url
        string provider
        ResourceType type
        boolean isActive
    }

    RESOURCE_SKILL_MAPPING {
        string id PK
        string resourceId FK
        string skillId FK
    }

    STUDENT_LEARNING_PROGRESS {
        string id PK
        string studentId FK
        string resourceId FK
        LearningStatus status
    }

    SKILL_CATEGORY ||--o{ SKILL : classifies
    CAREER_ROLE ||--o{ ROLE_SKILL_REQUIREMENT : defines
    SKILL ||--o{ ROLE_SKILL_REQUIREMENT : required_in
    CAREER_ROLE ||--o{ ASSESSMENT : maps_to
    ASSESSMENT ||--o{ QUESTION_BANK : contains
    SKILL ||--o{ QUESTION_BANK : tests

    ASSESSMENT ||--o{ ASSESSMENT_ATTEMPT : attempted_in
    STUDENT_PROFILE ||--o{ ASSESSMENT_ATTEMPT : takes
    ASSESSMENT_ATTEMPT ||--o{ QUESTION_RESPONSE : records
    QUESTION_BANK ||--o{ QUESTION_RESPONSE : answered_by
    ASSESSMENT_ATTEMPT ||--o{ ATTEMPT_SKILL_SCORE : breaks_down
    SKILL ||--o{ ATTEMPT_SKILL_SCORE : scored_in

    STUDENT_PROFILE ||--o{ STUDENT_SKILL_SCORE : maintains
    SKILL ||--o{ STUDENT_SKILL_SCORE : tracks

    LEARNING_RESOURCE ||--o{ RESOURCE_SKILL_MAPPING : tags
    SKILL ||--o{ RESOURCE_SKILL_MAPPING : remediated_by
    LEARNING_RESOURCE ||--o{ STUDENT_LEARNING_PROGRESS : tracked_in
    STUDENT_PROFILE ||--o{ STUDENT_LEARNING_PROGRESS : updates
```

### 4.3 Opportunities, Applications & Document Consent Vault

```mermaid
erDiagram
    COMPANY_PROFILE {
        string id PK
        string companyName
        VerificationStatus verificationStatus
    }

    OPPORTUNITY {
        string id PK
        string collegeId FK
        string companyId FK
        string title
        OpportunityType type
        WorkMode workMode
        float minCgpa
        datetime deadline
        OpportunityStatus status
    }

    OPPORTUNITY_REQUIRED_SKILL {
        string id PK
        string opportunityId FK
        string skillId FK
        float minProficiency
        boolean isRequired
    }

    OPPORTUNITY_BOOKMARK {
        string id PK
        string studentId FK
        string opportunityId FK
    }

    STUDENT_PROFILE {
        string id PK
        string studentId
        string fullName
        float readinessScore
    }

    APPLICATION {
        string id PK
        string opportunityId FK
        string studentId FK
        ApplicationStatus status
        float matchScore
        boolean profileConsentGranted
        string consentTextVersion
    }

    APPLICATION_STATUS_HISTORY {
        string id PK
        string applicationId FK
        string actorId
        string fromStatus
        string toStatus
    }

    INTERVIEW_SCHEDULE {
        string id PK
        string applicationId FK
        datetime scheduledAt
        InterviewMode mode
        InterviewOutcome outcome
    }

    PORTFOLIO_ITEM {
        string id PK
        string studentId FK
        string title
        PortfolioCategory category
        boolean isVerified
    }

    DOCUMENT {
        string id PK
        string studentId FK
        DocumentType documentType
        string title
        string cloudinaryPublicId UK
        boolean isPrivate
    }

    DOCUMENT_CONSENT_GRANT {
        string id PK
        string applicationId FK
        string documentId FK
        ConsentGrantStatus status
    }

    COMPANY_PROFILE ||--o{ OPPORTUNITY : publishes
    OPPORTUNITY ||--o{ OPPORTUNITY_REQUIRED_SKILL : requires
    OPPORTUNITY ||--o{ OPPORTUNITY_BOOKMARK : bookmarked_by
    STUDENT_PROFILE ||--o{ OPPORTUNITY_BOOKMARK : saves

    OPPORTUNITY ||--o{ APPLICATION : receives
    STUDENT_PROFILE ||--o{ APPLICATION : submits
    APPLICATION ||--o{ APPLICATION_STATUS_HISTORY : logs
    APPLICATION ||--o{ INTERVIEW_SCHEDULE : schedules

    STUDENT_PROFILE ||--o{ PORTFOLIO_ITEM : showcases
    STUDENT_PROFILE ||--o{ DOCUMENT : uploads
    APPLICATION ||--o{ DOCUMENT_CONSENT_GRANT : authorizes
    DOCUMENT ||--o{ DOCUMENT_CONSENT_GRANT : shared_via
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

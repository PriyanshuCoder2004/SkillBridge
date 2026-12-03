# SkillBridge Data Model & Entity Relationship Specification

## Document Overview
This document specifies the relational data model for **SkillBridge**, designed for PostgreSQL 15+ and managed via Prisma ORM.

The schema enforces:
1. **Single-College Boundary**: Scoping all students, faculty, departments, courses, and listings to the institutional college entity.
2. **Strict Role Permissions & Ownership**: Isolating user profile extensions, recruiter dossiers, and administrative configurations.
3. **Audit History & Immutability**: Tracking application status transitions, assessment attempts, and admin approvals over time.
4. **Consent-Gated Document Access**: Linking student documents to opportunities only through explicit consent grants.
5. **Deterministic Calculations**: Storing inputs and computed scores for placement-readiness and opportunity matching.

---

## 1. Entity Classification & Domain Boundaries

The data model is partitioned into nine logical domain groupings:
- **Institutional Core**: `College`, `Department`, `Course`
- **Identity & Access Management**: `User`, `Role`, `RefreshToken`, `PasswordResetToken`, `AuditLog`
- **User Role Profiles**: `StudentProfile`, `CompanyProfile`, `AcademicianProfile`, `CollegeAdminProfile`
- **Skills Taxonomy & Curriculum**: `SkillCategory`, `Skill`, `StudentSelfReportedSkill`, `CareerRole`, `RoleSkillRequirement`, `CourseSkillMapping`
- **Assessments & Scoring**: `Assessment`, `QuestionBank`, `AssessmentAttempt`, `QuestionResponse`, `AttemptSkillScore`, `StudentSkillScore`
- **Learning Catalogue**: `LearningResource`, `ResourceSkillMapping`, `StudentLearningProgress`
- **Opportunities & Recruitment**: `Opportunity`, `OpportunityRequiredSkill`, `OpportunityBookmark`, `Application`, `ApplicationStatusHistory`, `InterviewSchedule`
- **Faculty-Industry Collaboration**: `CollaborationProgram`, `ProgramSkillMapping`, `ExpressionOfInterest`
- **Portfolio & Document Vault**: `PortfolioItem`, `Document`, `DocumentConsentGrant`, `InAppNotification`

---

## 2. Detailed Entity Specifications

### 2.1 Institutional Core

#### `College`
Represents the single academic institution.
- `id`: `String` (UUID, PK)
- `name`: `String` (e.g., "National Institute of Engineering & Technology")
- `code`: `String` (Unique, e.g., "NIET-DELHI")
- `domain`: `String` (e.g., "niet.edu")
- `logoUrl`: `String?`
- `address`: `String?`
- `createdAt`: `DateTime` (Default: `now()`)
- `updatedAt`: `DateTime` (Updated automatically)

#### `Department`
Academic branches within the college.
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`, OnDelete: Cascade)
- `name`: `String` (e.g., "Computer Science & Engineering")
- `code`: `String` (e.g., "CSE")
- `hodName`: `String?`
- `createdAt`: `DateTime` (Default: `now()`)

#### `Course`
Academic subjects/courses offered by departments, mapped to skills for curriculum-alignment analytics.
- `id`: `String` (UUID, PK)
- `departmentId`: `String` (FK -> `Department.id`, OnDelete: Cascade)
- `code`: `String` (e.g., "CS-301")
- `name`: `String` (e.g., "Database Management Systems")
- `semester`: `Int`
- `credits`: `Int`
- `syllabusSummary`: `String?` (Text)

---

### 2.2 Identity & Access Management

#### `User`
Primary authentication identity across all roles.
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`)
- `email`: `String` (Unique, indexed, lowercase)
- `passwordHash`: `String` (bcrypt hash)
- `role`: `Enum` (`STUDENT`, `COMPANY`, `ACADEMICIAN`, `COLLEGE_ADMIN`)
- `isEmailVerified`: `Boolean` (Default: `false`, verified via `EmailVerificationToken`)
- `status`: `Enum` (`PENDING_APPROVAL`, `ACTIVE`, `SUSPENDED`)
  - Student: `status: ACTIVE`, but `isEmailVerified` must be `true` to obtain tokens.
  - Company: `status: ACTIVE`, but requires `isEmailVerified: true` AND `CompanyProfile.verificationStatus: APPROVED` to sign in.
  - Academician: Status governed by Decision D3 (`PENDING_APPROVAL` vs `ACTIVE`), requires `isEmailVerified: true`.
  - College Admin: Provisioned via seed as `status: ACTIVE`, `isEmailVerified: true`.
- `lastLoginAt`: `DateTime?`
- `createdAt`: `DateTime` (Default: `now()`)
- `updatedAt`: `DateTime`

#### `EmailVerificationToken`
Single-use cryptographic token for verifying user email addresses.
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, OnDelete: Cascade)
- `tokenHash`: `String` (Unique, SHA-256 hash)
- `expiresAt`: `DateTime` (24-hour expiration)
- `used`: `Boolean` (Default: `false`)
- `createdAt`: `DateTime` (Default: `now()`)

#### `RefreshToken`
Enables secure sliding session tokens with automatic token-family tracking and reuse detection.
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, OnDelete: Cascade)
- `familyId`: `String` (UUID, Indexed - Groups tokens belonging to a single login session family)
- `tokenHash`: `String` (Unique, SHA-256 hash of refresh token)
- `replacedByTokenHash`: `String?` (Unique SHA-256 hash of the successor token issued during rotation)
- `expiresAt`: `DateTime` (7-day validity)
- `revoked`: `Boolean` (Default: `false`)
- `createdAt`: `DateTime` (Default: `now()`)

*Token-Family Lifecycle & Reuse Defense*:
- **Login (`POST /api/v1/auth/login`)**: Generates a new cryptographically random `familyId` along with the initial refresh token.
- **Rotation (`POST /api/v1/auth/refresh`)**: The consumed token is marked `revoked: true`, its `replacedByTokenHash` is recorded, and a new unrevoked token is generated inheriting the same `familyId`.
- **Theft / Reuse Detection**: If an already-revoked token hash is submitted, the server detects token theft, immediately revokes all active tokens sharing that `familyId` (terminating all session descendants), and records a security audit entry.
- **Logout (`POST /api/v1/auth/logout`)**: Marks all tokens with that `familyId` as `revoked: true`.

#### `PasswordResetToken`
Short-lived single-use recovery token.
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, OnDelete: Cascade)
- `tokenHash`: `String` (Unique, SHA-256 hash)
- `expiresAt`: `DateTime` (typically 15–30 minutes)
- `used`: `Boolean` (Default: `false`)
- `createdAt`: `DateTime` (Default: `now()`)

#### `AuditLog`
Append-only log for institutional accountability and administrative compliance.
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`)
- `actorId`: `String` (FK -> `User.id`)
- `action`: `String` (e.g. `COMPANY_VERIFIED`, `OPPORTUNITY_APPROVED`, `APPLICATION_STATUS_CHANGED`, `QUESTION_APPROVED`)
- `targetType`: `String` (e.g. `CompanyProfile`, `Opportunity`, `Application`, `QuestionBank`)
- `targetId`: `String`
- `metadata`: `Json?` (Previous vs new state details)
- `ipAddress`: `String?`
- `createdAt`: `DateTime` (Default: `now()`)

---

### 2.3 User Role Profiles

#### `StudentProfile`
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, Unique, OnDelete: Cascade)
- `departmentId`: `String` (FK -> `Department.id`)
- `studentId`: `String` (College Roll / Enrolment Number)
- `fullName`: `String`
- `batchYear`: `Int` (e.g., 2026)
- `cgpa`: `Float?`
- `bio`: `String?` (Text)
- `targetRoleId`: `String?` (FK -> `CareerRole.id`)
- `readinessScore`: `Float` (Default: `0.0`, Computed advisory indicator: 0–100%)
- `isProfileComplete`: `Boolean` (Default: `false`)
- `createdAt`: `DateTime`
- `updatedAt`: `DateTime`

#### `CompanyProfile`
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, Unique, OnDelete: Cascade)
- `companyName`: `String`
- `industrySector`: `String` (e.g. "Software & Cloud Services", "FinTech")
- `websiteUrl`: `String`
- `recruiterName`: `String`
- `recruiterPhone`: `String?`
- `headquarters`: `String`
- `verificationStatus`: `Enum` (`PENDING`, `APPROVED`, `REJECTED`) - Default: `PENDING`
- `verifiedById`: `String?` (FK -> `User.id`)
- `verificationNotes`: `String?`
- `verifiedAt`: `DateTime?`
- `createdAt`: `DateTime`

#### `AcademicianProfile`
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, Unique, OnDelete: Cascade)
- `departmentId`: `String` (FK -> `Department.id`)
- `employeeId`: `String`
- `fullName`: `String`
- `designation`: `String` (e.g., "Associate Professor")
- `qualification`: `String` (e.g., "Ph.D. in Computer Science")
- `researchInterests`: `String[]` (Array of keywords)
- `collaborationInterests`: `String[]` (e.g., `["FDP", "CONSULTANCY", "MENTORSHIP"]`)
- `createdAt`: `DateTime`

#### `AdviseeAssignment`
Binds an academician faculty mentor to an assigned student advisee, enforcing strict authorization boundaries (Decision D2).
- `id`: `String` (UUID, PK)
- `academicianId`: `String` (FK -> `AcademicianProfile.id`, OnDelete: Cascade)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `assignedById`: `String` (FK -> `User.id`, Admin who provisioned assignment)
- `academicYear`: `Int` (e.g. 2026)
- `assignedAt`: `DateTime` (Default: `now()`)
- Unique constraint: `[academicianId, studentId]`

#### `CollegeAdminProfile`
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, Unique, OnDelete: Cascade)
- `fullName`: `String`
- `designation`: `String` (e.g., "Director of Training & Placement")
- `officePhone`: `String?`
- `createdAt`: `DateTime`

---

### 2.4 Skills Taxonomy & Curriculum

#### `SkillCategory`
- `id`: `String` (UUID, PK)
- `name`: `String` (e.g. "Programming Languages", "Databases", "Cloud Infrastructure", "Soft Skills")

#### `Skill`
- `id`: `String` (UUID, PK)
- `categoryId`: `String` (FK -> `SkillCategory.id`)
- `name`: `String` (Unique, e.g. "PostgreSQL", "React", "Python", "Data Structures")
- `description`: `String?`

#### `CareerRole`
Standard career benchmarks (e.g., "Full Stack Developer", "Data Analyst", "DevOps Engineer").
- `id`: `String` (UUID, PK)
- `title`: `String` (Unique)
- `description`: `String`
- `departmentId`: `String?` (FK -> `Department.id`, Optional alignment)

#### `RoleSkillRequirement`
Defines required vs optional skills and target benchmark levels for each career role.
- `id`: `String` (UUID, PK)
- `careerRoleId`: `String` (FK -> `CareerRole.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Cascade)
- `weight`: `Float` (Default: `1.0`, Importance weighting in match calculations)
- `isRequired`: `Boolean` (Default: `true`)
- `benchmarkScore`: `Float` (Target proficiency percentage: e.g. 70.0%)

#### `CourseSkillMapping`
Maps college course syllabi to skills for institutional curriculum-alignment gap analytics.
- `id`: `String` (UUID, PK)
- `courseId`: `String` (FK -> `Course.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Cascade)
- `coverageLevel`: `Enum` (`INTRODUCTORY`, `INTERMEDIATE`, `ADVANCED`)

#### `StudentSelfReportedSkill`
Stores self-declared skills and interest proficiencies declared by students in their profile (`S02`/`S03`).
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Cascade)
- `proficiencyLevel`: `Enum` (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`)
- `createdAt`: `DateTime` (Default: `now()`)
- `updatedAt`: `DateTime`
- Unique constraint: `[studentId, skillId]`
*(Boundary Rule: User-declared skills are displayed as self-reported profile tags. They do **not** contribute numeric proficiency to official `Skill Match Score` calculations or the `Readiness Score` $S_{\text{skill}}$, both of which strictly require validated diagnostic assessment attempt scores).*

---

### 2.5 Assessments & Deterministic Scoring

#### `Assessment`
Institutional diagnostic test definitions.
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`)
- `title`: `String` (e.g., "Full Stack Diagnostic Assessment 2026")
- `durationMinutes`: `Int` (e.g., 45)
- `totalQuestions`: `Int`
- `status`: `Enum` (`DRAFT`, `PUBLISHED`, `ARCHIVED`)
- `careerRoleId`: `String?` (FK -> `CareerRole.id`)

#### `QuestionBank`
MCQ questions with deterministic answer keys. AI-generated drafts remain in `DRAFT_PENDING_REVIEW` until reviewed by College Admin.
- `id`: `String` (UUID, PK)
- `assessmentId`: `String?` (FK -> `Assessment.id`, Optional)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Restrict)
- `questionText`: `String` (Text)
- `options`: `Json` (Array of option objects: `[{ id: "A", text: "..." }, { id: "B", text: "..." }]`)
- `correctOptionId`: `String` (e.g. "B")
- `explanation`: `String?` (Text)
- `difficulty`: `Enum` (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`)
- `status`: `Enum` (`DRAFT_PENDING_REVIEW`, `APPROVED`, `ARCHIVED`)
- `isAiGenerated`: `Boolean` (Default: `false`)
- `reviewedById`: `String?` (FK -> `User.id`)
- `createdAt`: `DateTime`

#### `AssessmentAttempt`
Student test attempt session.
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `assessmentId`: `String` (FK -> `Assessment.id`)
- `startedAt`: `DateTime` (Default: `now()`)
- `completedAt`: `DateTime?`
- `totalScore`: `Float?` (Deterministic percentage: 0–100%)
- `status`: `Enum` (`IN_PROGRESS`, `SUBMITTED`, `EXPIRED`)

#### `QuestionResponse`
Individual MCQ answers selected by the student.
- `id`: `String` (UUID, PK)
- `attemptId`: `String` (FK -> `AssessmentAttempt.id`, OnDelete: Cascade)
- `questionId`: `String` (FK -> `QuestionBank.id`)
- `selectedOptionId`: `String?`
- `isCorrect`: `Boolean` (Computed on submission against `correctOptionId`)
- `timeSpentSeconds`: `Int?`

#### `AttemptSkillScore`
Granular, per-attempt skill score record preserving diagnostic attempt history and performance progression over time.
- `id`: `String` (UUID, PK)
- `attemptId`: `String` (FK -> `AssessmentAttempt.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Cascade)
- `questionsCount`: `Int` (Number of questions testing this skill in the attempt)
- `correctCount`: `Int` (Number of questions answered correctly)
- `scorePercentage`: `Float` (Deterministic attempt score: `(correctCount / questionsCount) * 100.0`)
- `createdAt`: `DateTime` (Default: `now()`)
- Unique constraint: `[attemptId, skillId]`
*(Derivation & Audit: When an attempt is submitted, `AttemptSkillScore` rows are recorded immutably. The student's current aggregate proficiency in `StudentSkillScore` is then derived/updated from validated attempts, preserving complete historical test attempts for advisee reviews and trend analysis).*

#### `StudentSkillScore`
Aggregate deterministic skill proficiency derived from validated assessment attempts.
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`)
- `score`: `Float` (Proficiency percentage: 0–100%)
- `lastAssessedAt`: `DateTime`
- Unique constraint: `[studentId, skillId]`

---

### 2.6 Learning Catalogue & Roadmaps

#### `LearningResource`
Curated educational materials tagged by skill and difficulty.
- `id`: `String` (UUID, PK)
- `title`: `String`
- `description`: `String?`
- `url`: `String`
- `provider`: `String` (e.g. "freeCodeCamp", "Coursera", "MDN", "MIT OpenCourseWare")
- `type`: `Enum` (`VIDEO`, `ARTICLE`, `DOCUMENTATION`, `COURSE`)
- `difficulty`: `Enum` (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`)
- `estimatedHours`: `Float?`
- `isActive`: `Boolean` (Default: `true`)

#### `ResourceSkillMapping`
- `id`: `String` (UUID, PK)
- `resourceId`: `String` (FK -> `LearningResource.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`, OnDelete: Cascade)

#### `StudentLearningProgress`
Tracks personal roadmap progress.
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `resourceId`: `String` (FK -> `LearningResource.id`)
- `status`: `Enum` (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`)
- `completedAt`: `DateTime?`
- Unique constraint: `[studentId, resourceId]`

---

### 2.7 Opportunities, Matching & Recruitment Lifecycle

#### `Opportunity`
Postings by approved companies.
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`)
- `companyId`: `String` (FK -> `CompanyProfile.id`, OnDelete: Cascade)
- `title`: `String` (e.g., "Full Stack Developer Intern")
- `type`: `Enum` (`INTERNSHIP`, `FULL_TIME_JOB`, `APPRENTICESHIP`, `LIVE_PROJECT`, `WORKSHOP`)
- `description`: `String` (Text)
- `responsibilities`: `String` (Text)
- `eligibilityCriteria`: `String` (Text)
- `minCgpa`: `Float?`
- `allowedDepartments`: `String[]` (Array of Department IDs)
- `targetBatchYears`: `Int[]` (e.g., `[2026, 2027]`)
- `openings`: `Int` (Default: `1`)
- `stipendSalary`: `String?`
- `location`: `String`
- `workMode`: `Enum` (`ON_SITE`, `REMOTE`, `HYBRID`)
- `deadline`: `DateTime`
- `status`: `Enum` (`DRAFT`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `CLOSED`, `ARCHIVED`)
- `approvedById`: `String?` (FK -> `User.id`)
- `approvalNotes`: `String?`
- `createdAt`: `DateTime`
- `updatedAt`: `DateTime`

#### `OpportunityRequiredSkill`
- `id`: `String` (UUID, PK)
- `opportunityId`: `String` (FK -> `Opportunity.id`, OnDelete: Cascade)
- `skillId`: `String` (FK -> `Skill.id`)
- `minProficiency`: `Float` (Target threshold: e.g. 60.0%)
- `isRequired`: `Boolean` (Default: `true`)

#### `Application`
Student job application record.
- `id`: `String` (UUID, PK)
- `opportunityId`: `String` (FK -> `Opportunity.id`, OnDelete: Restrict)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Restrict)
- `status`: `Enum` (`APPLIED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `REJECTED`, `SELECTED`, `WITHDRAWN`) - Default: `APPLIED`
- `matchScore`: `Float` (Deterministic score calculated at submission time from verified assessment attempts only)
- `profileConsentGranted`: `Boolean` (Explicitly granted by student on submission; NEVER default true)
- `disclosedProfileFields`: `String[]` (Exact list of profile fields released to the employer from allowlist: `["fullName", "email", "department", "batchYear", "cgpa", "assessedSkillScores", "verifiedPortfolioSummary"]`)
- `consentTextVersion`: `String` (e.g. `"v1.0-2026-11"`)
- `consentGrantedAt`: `DateTime` (Server timestamp recorded upon submission)
- `recruiterNotes`: `String?` (Private internal evaluation notes)
- `createdAt`: `DateTime` (Default: `now()`)
- `updatedAt`: `DateTime`
- Unique constraint: `[opportunityId, studentId]` (Prevents duplicate submissions)
*(Note: Binary document sharing is decoupled and activated in Phase 5 via `DocumentConsentGrant`)*.

#### `ApplicationStatusHistory`
Immutable audit log of recruitment lifecycle progression.
- `id`: `String` (UUID, PK)
- `applicationId`: `String` (FK -> `Application.id`, OnDelete: Cascade)
- `actorId`: `String` (FK -> `User.id`)
- `fromStatus`: `String?`
- `toStatus`: `String`
- `remarks`: `String?`
- `createdAt`: `DateTime` (Default: `now()`)

#### `InterviewSchedule`
- `id`: `String` (UUID, PK)
- `applicationId`: `String` (FK -> `Application.id`, OnDelete: Cascade)
- `scheduledById`: `String` (FK -> `User.id`)
- `scheduledAt`: `DateTime`
- `durationMinutes`: `Int` (Default: `30`)
- `mode`: `Enum` (`ONLINE_MEET`, `ON_CAMPUS`)
- `meetingUrl`: `String?`
- `instructions`: `String?`
- `outcome`: `Enum` (`SCHEDULED`, `COMPLETED`, `CANCELLED`) - Default: `SCHEDULED`
- `createdAt`: `DateTime`

#### `OpportunityBookmark`
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `opportunityId`: `String` (FK -> `Opportunity.id`, OnDelete: Cascade)
- `createdAt`: `DateTime` (Default: `now()`)
- Unique constraint: `[studentId, opportunityId]`

---

### 2.8 Faculty-Industry Collaboration

#### `CollaborationProgram`
Programs for academic staff (FDPs, Research Consultancy, Guest Lectures, Mentorship).
- `id`: `String` (UUID, PK)
- `collegeId`: `String` (FK -> `College.id`)
- `companyId`: `String` (FK -> `CompanyProfile.id`, OnDelete: Cascade)
- `title`: `String`
- `type`: `Enum` (`FACULTY_INTERNSHIP`, `INDUSTRIAL_TRAINING`, `FDP`, `CONSULTANCY`, `JOINT_RESEARCH`, `GUEST_LECTURE`, `WORKSHOP`)
- `description`: `String` (Text)
- `prerequisites`: `String?`
- `durationWeeks`: `Int?`
- `status`: `Enum` (`PENDING_APPROVAL`, `APPROVED`, `CLOSED`)
- `createdAt`: `DateTime`

#### `ExpressionOfInterest`
Faculty application to an industry collaboration program.
- `id`: `String` (UUID, PK)
- `programId`: `String` (FK -> `CollaborationProgram.id`, OnDelete: Cascade)
- `academicianId`: `String` (FK -> `AcademicianProfile.id`, OnDelete: Cascade)
- `statement`: `String` (Text)
- `status`: `Enum` (`SUBMITTED`, `ACCEPTED`, `REJECTED`) - Default: `SUBMITTED`
- `createdAt`: `DateTime`
- Unique constraint: `[programId, academicianId]`

---

### 2.9 Student Portfolio, Documents & Consent

#### `PortfolioItem`
Projects, achievements, and certifications maintained by students.
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `title`: `String`
- `category`: `Enum` (`ACADEMIC_PROJECT`, `INTERNSHIP`, `CERTIFICATION`, `HACKATHON`, `PUBLICATION`)
- `description`: `String` (Text)
- `projectUrl`: `String?`
- `isVerified`: `Boolean` (Default: `false`)
- `verifiedBy`: `String?` (e.g. Faculty Name or Institution Admin)
- `verifiedAt`: `DateTime?`
- `createdAt`: `DateTime`

#### `Document`
Stores file metadata for assets hosted securely on Cloudinary.
- `id`: `String` (UUID, PK)
- `studentId`: `String` (FK -> `StudentProfile.id`, OnDelete: Cascade)
- `documentType`: `Enum` (`RESUME`, `CERTIFICATE`, `TRANSCRIPT`, `PROJECT_REPORT`)
- `title`: `String`
- `cloudinaryPublicId`: `String` (Unique Cloudinary resource ID)
- `fileFormat`: `String` (e.g. "pdf")
- `fileSizeBytes`: `Int`
- `isPrivate`: `Boolean` (Default: `true`, Requires signed URL token)
- `createdAt`: `DateTime`

#### `DocumentConsentGrant`
Enforces privacy and explicit consent: binds student documents to a specific application/company (Phase 5).
- `id`: `String` (UUID, PK)
- `applicationId`: `String` (FK -> `Application.id`, OnDelete: Cascade)
- `documentId`: `String` (FK -> `Document.id`, OnDelete: Restrict)
- `status`: `Enum` (`ACTIVE`, `REVOKED`, `EXPIRED`) - Default: `ACTIVE`
- `grantedAt`: `DateTime` (Default: `now()`)
- `revokedAt`: `DateTime?`
- `expiresAt`: `DateTime?`
- Unique constraint: `[applicationId, documentId]`

*Document Access Revocation & Signed URL Invalidation Rules*:
1. **Trigger Events**: Consent revocation by student (`PATCH /api/v1/documents/consent-grants/:id/revoke`), application withdrawal (`WITHDRAWN`), or application rejection (`REJECTED`) immediately sets `status: REVOKED` (or `EXPIRED`) with `revokedAt: now()`.
2. **Immediate Issuance Block**: The backend immediately blocks generation or issuance of any new signed Cloudinary download URLs for that recruiter, candidate, or listing.
3. **Provider-Side Signed URL Invalidation Notice**: Previously issued signed download URLs (issued with a short 15-minute TTL) may remain usable at the CDN edge until their cryptographic expiry timestamp elapses, unless Cloudinary provider-side asset access invalidation / URL invalidation is explicitly implemented and verified.
4. **Rejection Access & Retention Boundary**: Upon application rejection, portal document access is locked immediately (issuance of new signed URLs blocked). Recruiter evaluation notes and application status audit records (`ApplicationStatusHistory`) are preserved for compliance. Extended post-rejection document access or document retention duration is an open team decision awaiting formal team/compliance approval.

#### `InAppNotification`
Role-scoped notifications for application status updates, interview schedules, and approvals.
- `id`: `String` (UUID, PK)
- `userId`: `String` (FK -> `User.id`, OnDelete: Cascade)
- `title`: `String`
- `message`: `String`
- `type`: `Enum` (`APPLICATION_UPDATE`, `INTERVIEW_SCHEDULED`, `LISTING_APPROVED`, `ASSESSMENT_REMINDER`, `SYSTEM`)
- `link`: `String?` (Internal frontend route)
- `isRead`: `Boolean` (Default: `false`)
- `createdAt`: `DateTime` (Default: `now()`)

---

## 3. Mathematical Calculations & Formulas

### 3.1 Placement-Readiness Indicator (0–100 Normalized - Pending Decision D4 Approval)
The placement readiness gauge is **strictly deterministic** and calculated on demand or upon assessment completion:

$$\text{Readiness Score} = (0.50 \times S_{\text{skill}}) + (0.25 \times S_{\text{assess}}) + (0.15 \times S_{\text{profile}}) + (0.10 \times S_{\text{port}})$$

All four input components are normalized to a standard $[0, 100]$ interval:

1. **Skill Benchmark Score ($S_{\text{skill}} \in [0, 100]$)**:
   - Evaluates the student's assessed skill scores against the benchmark requirements of their target `CareerRole`.
   - $S_{\text{skill}} = \frac{1}{M} \sum_{j=1}^{M} \min\left(100.0, \frac{\text{StudentScore}_j}{\text{BenchmarkScore}_j} \times 100.0\right)$ across the $M$ required skills for the role. (Defaults to $0.0$ if no diagnostic assessments taken).
2. **Assessment Participation ($S_{\text{assess}} \in [0, 100]$)**:
   - Measures completion of diagnostic assessments required for the target career track.
   - $S_{\text{assess}} = \min\left(100.0, \frac{\text{Completed Diagnostic Attempts}}{\text{Required Diagnostic Tracks}} \times 100.0\right)$.
3. **Profile Completeness ($S_{\text{profile}} \in [0, 100]$)**:
   - Standardized 5-point institutional checklist (20 points each):
     - Target Career Role Selected: 20 pts
     - Professional Bio / Summary Completed ($\ge 50$ characters): 20 pts
     - Department & Graduation Batch Specified: 20 pts
     - Primary Skills Declared ($\ge 3$ skills): 20 pts
     - Academic Performance Recorded (CGPA entered): 20 pts
     - Total: $0 \le S_{\text{profile}} \le 100$.
4. **Verified Portfolio Items ($S_{\text{port}} \in [0, 100]$)**:
   - Normalized score based on faculty/admin-verified capstone projects, internships, or certifications:
   - $S_{\text{port}} = \min(100.0, \text{Verified Items Count} \times 50.0)$, where 2 verified items yields 100.0 points.

#### Worked Example:
Student Aarav targets "Full Stack Developer" (Requires React benchmark 70%, Node.js benchmark 70%):
- Assessed Scores: React = 70% (Ratio: $70/70 \times 100 = 100$), Node.js = 56% (Ratio: $56/70 \times 100 = 80$).
  $S_{\text{skill}} = (100 + 80)/2 = 90.0$.
- Has completed 1 of 1 required diagnostic track: $S_{\text{assess}} = 100.0$.
- Profile checklist: Target role (20), bio (20), dept/batch (20), skills (20), CGPA (20) all complete: $S_{\text{profile}} = 100.0$.
- Verified items: 1 faculty-verified capstone project: $S_{\text{port}} = \min(100.0, 1 \times 50.0) = 50.0$.
- **Readiness Calculation**:
  $$\text{Readiness Score} = (0.50 \times 90.0) + (0.25 \times 100.0) + (0.15 \times 100.0) + (0.10 \times 50.0) = 45.0 + 25.0 + 15.0 + 5.0 = 90.0\%$$
- **Neutral Advisory Milestone Band**: "Advanced Milestone" ($80–100\%$). Inputs are fully explained on the student dashboard. Disclaimer: Formative advisory metric; does not predict hiring or guarantee employment.

---

### 3.2 Opportunity Match & Hard Eligibility Gating (Pending Decision D5 Approval)
Matching is an explainable advisory evaluation separated into two distinct stages:

#### Stage 1: Hard Eligibility Gate (Binary `PASS` / `FAIL`)
Mandatory institutional constraints must be satisfied before application submission is unlocked:
1. **Department Eligibility**: `Student.departmentId` $\in$ `Opportunity.allowedDepartments`.
2. **Academic Eligibility**: `Student.cgpa` $\ge$ `Opportunity.minCgpa` (if specified).
3. **Batch Year Eligibility**: `Student.batchYear` $\in$ `Opportunity.targetBatchYears` (if specified).
- If any condition fails, the gate evaluates to **`FAIL`**. The student is marked **"Ineligible"**, the specific failing criterion is explained to the student, and application submission is strictly disabled.
- Ineligible students are never assigned an artificial multiplier (e.g. 0.5) to imply they can apply.

#### Stage 2: Advisory Skill Match Score ($0–100\%$)
Calculated to advise students and recruiters on technical skill alignment across the $N$ required skills of the opportunity:

$$\text{Skill Match Score} = \sum_{i=1}^{N} \left( w_i \times \min\left(100.0, \frac{\text{Assessed Skill Score}_i}{\text{Benchmark Level}_i} \times 100.0\right) \right)$$

Where $\sum_{i=1}^{N} w_i = 1.0$.

##### Data Source Rules for Matching:
1. **Assessed Scores Only**: The numeric calculation uses **only** validated scores from `StudentSkillScore` (derived from `AttemptSkillScore` records).
2. **Self-Reported Skills Excluded from Match Score**: Skills self-declared in `StudentSelfReportedSkill` are displayed separately in recruiter screening dossiers (`C07`) as qualitative tags; they **never** inflate the numerical `Skill Match Score`.
3. **Unassessed Required Skills**: If a required skill has not been assessed via a diagnostic test, $\text{Assessed Skill Score}_i$ defaults to $0.0$, and the skill is explicitly displayed in the UI as a "Missing Assessment / Skill Gap".

#### Worked Example:
Opportunity: "Cloud Application Developer Intern"
- Mandatory Eligibility Criteria: Allowed Departments = `['CSE', 'IT']`, Min CGPA = 7.5, Target Batch Years = `[2026]`.
- Required Skills:
  - Skill 1: React (Weight $w_1 = 0.5$, Benchmark = 70%)
  - Skill 2: PostgreSQL (Weight $w_2 = 0.3$, Benchmark = 60%)
  - Skill 3: Docker (Weight $w_3 = 0.2$, Benchmark = 50%)

**Case A (Eligible Candidate)**:
- Candidate Aarav: Dept = `CSE` (`PASS`), CGPA = 8.2 $\ge$ 7.5 (`PASS`), Batch Year = 2026 $\in [2026]$ (`PASS`). **Eligibility Gate: `PASS`**.
- Scores: React = 70% (Ratio: $100\%$), PostgreSQL = 45% (Ratio: $45/60 \times 100 = 75\%$), Docker = 40% (Ratio: $40/50 \times 100 = 80\%$).
- $\text{Skill Match Score} = (0.5 \times 100) + (0.3 \times 75) + (0.2 \times 80) = 50.0 + 22.5 + 16.0 = 88.5\%$.
- UI Result: **Eligible to Apply** | **88.5% Skill Match** (Strong in React, Minor Gaps in PostgreSQL & Docker).

**Case B (Ineligible Candidate)**:
- Candidate Rohit: Dept = `Mechanical` (Not in allowed departments: `FAIL`), CGPA = 7.1 < 7.5 (`FAIL`), Batch Year = 2027 $\notin [2026]$ (`FAIL`).
- **Eligibility Gate: `FAIL`**.
- UI Result: **Ineligible to Apply** ("Does not meet minimum CGPA 7.5, Department requirement, and Target Batch Year 2026"). Application button disabled. Skill Match (e.g. 65%) may be shown for advisory development only.

---

### 3.3 Institutional Analytics & Industry Skill Demand Source
- **Demand Metric Source**: Industry skill demand metrics displayed in `AD06` are computed **strictly from active, approved opportunities posted on this portal by verified partner companies** (aggregating required skill frequencies and benchmark proficiencies from `OpportunityRequiredSkill`).
- **No External Scrapers**: No external job-board scrapers, external labor-market feeds, or fabricated data sources are connected.
- **Curriculum Gap Analysis**: Computes the delta between portal industry skill demand and departmental curriculum coverage mapped in `CourseSkillMapping`. Findings are presented as advisory review indicators for academic leadership.

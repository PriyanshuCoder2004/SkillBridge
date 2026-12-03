import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Landing & Auth Screens (G01–G09)
import { G01LandingPage } from './pages/auth/G01LandingPage';
import { G02LoginPage } from './pages/auth/G02LoginPage';
import { G03RoleSelectionPage } from './pages/auth/G03RoleSelectionPage';
import { G04StudentRegisterPage } from './pages/auth/G04StudentRegisterPage';
import { G05AcademicianRegisterPage } from './pages/auth/G05AcademicianRegisterPage';
import { G06ForgotPasswordPage } from './pages/auth/G06ForgotPasswordPage';
import { G07CheckEmailPage } from './pages/auth/G07CheckEmailPage';
import { G08SetNewPasswordPage } from './pages/auth/G08SetNewPasswordPage';
import { G09CompanyRegisterPage } from './pages/auth/G09CompanyRegisterPage';

// Role Dashboard Screens (S01, C01, A01, AD01)
import { S01StudentDashboard } from './pages/student/S01StudentDashboard';
import { C01CompanyDashboard } from './pages/company/C01CompanyDashboard';
import { A01AcademicianDashboard } from './pages/academician/A01AcademicianDashboard';
import { AD01AdminDashboard } from './pages/admin/AD01AdminDashboard';

// Phase 2 Student Modules (S02–S07)
import { S02StudentProfileCompletion } from './pages/student/S02StudentProfileCompletion';
import { S03StudentProfile } from './pages/student/S03StudentProfile';
import { S04AssessmentIntro } from './pages/student/S04AssessmentIntro';
import { S05AssessmentRunner } from './pages/student/S05AssessmentRunner';
import { S06AssessmentResults } from './pages/student/S06AssessmentResults';
import { S07LearningRoadmap } from './pages/student/S07LearningRoadmap';

// Phase 3 Student Opportunity & Application Screens (S08–S11)
import { S08OpportunitySearch } from './pages/student/S08OpportunitySearch';
import { S09OpportunityDetails } from './pages/student/S09OpportunityDetails';
import { S10ApplicationConsent } from './pages/student/S10ApplicationConsent';
import { S11MyApplications } from './pages/student/S11MyApplications';

// Phase 6 Student AI Career Assistant (S12)
import { S12AICareerAssistant } from './pages/student/S12AICareerAssistant';

// Phase 3 Company Screens (C02–C09)
import { C02CompanyProfile } from './pages/company/C02CompanyProfile';
import { C03CompanyOpportunityList } from './pages/company/C03CompanyOpportunityList';
import { C04CreateEditOpportunity } from './pages/company/C04CreateEditOpportunity';
import { C05CompanyOpportunityDetails } from './pages/company/C05CompanyOpportunityDetails';
import { C06ApplicantScreeningDirectory } from './pages/company/C06ApplicantScreeningDirectory';
import { C07CandidateReviewDossier } from './pages/company/C07CandidateReviewDossier';
import { C08InterviewScheduling } from './pages/company/C08InterviewScheduling';
import { C09RecruitmentPipeline } from './pages/company/C09RecruitmentPipeline';

// Phase 3 Admin Governance Screens (AD03–AD04)
import { AD03IndustryPartnerManagement } from './pages/admin/AD03IndustryPartnerManagement';
import { AD04OpportunityApproval } from './pages/admin/AD04OpportunityApproval';
import { AD05ApplicationLedger } from './pages/admin/AD05ApplicationLedger';

// Phase 4 Academician Screens (A02–A08)
import { A02FacultyProfile } from './pages/academician/A02FacultyProfile';
import { A03MyStudentsAdvisees } from './pages/academician/A03MyStudentsAdvisees';
import { A04StudentProgressSkillProfile } from './pages/academician/A04StudentProgressSkillProfile';
import { A05ProjectMilestoneReview } from './pages/academician/A05ProjectMilestoneReview';
import { A06IndustryCollaborationOpportunities } from './pages/academician/A06IndustryCollaborationOpportunities';
import { A07CollaborationActivityDetails } from './pages/academician/A07CollaborationActivityDetails';
import { A08MentorshipAcademicFeedback } from './pages/academician/A08MentorshipAcademicFeedback';

// Phase 4 College Admin Screens (AD02, AD06–AD08)
import { AD02StudentUserManagement } from './pages/admin/AD02StudentUserManagement';
import { AD06InstitutionalAnalyticsReports } from './pages/admin/AD06InstitutionalAnalyticsReports';
import { AD07CollaborationProgramManagement } from './pages/admin/AD07CollaborationProgramManagement';
import { AD08AdminProfileCollegeSettings } from './pages/admin/AD08AdminProfileCollegeSettings';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-brand-navy text-brand-lightText selection:bg-brand-cobalt selection:text-white">
          <Navbar />
          <main className="flex-grow flex flex-col">
            <Routes>
              {/* Public Landing & Authentication Gateway */}
              <Route path="/" element={<G01LandingPage />} />
              <Route path="/login" element={<G02LoginPage />} />
              <Route path="/register" element={<G03RoleSelectionPage />} />
              <Route path="/register/student" element={<G04StudentRegisterPage />} />
              <Route path="/register/academician" element={<G05AcademicianRegisterPage />} />
              <Route path="/register/company" element={<G09CompanyRegisterPage />} />
              <Route path="/forgot-password" element={<G06ForgotPasswordPage />} />
              <Route path="/check-email" element={<G07CheckEmailPage />} />
              <Route path="/verify-email" element={<G07CheckEmailPage />} />
              <Route path="/reset-password" element={<G08SetNewPasswordPage />} />

              {/* Student Authenticated Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S01StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S03StudentProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile/edit"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S02StudentProfileCompletion />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/profile/completion"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S02StudentProfileCompletion />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/assessments"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S04AssessmentIntro />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/assessments/:id"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S04AssessmentIntro />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/assessments/:id/runner"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S05AssessmentRunner />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/assessments/attempts/:attemptId/results"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S06AssessmentResults />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/roadmap"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S07LearningRoadmap />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/opportunities"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S08OpportunitySearch />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/opportunities/:id"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S09OpportunityDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/opportunities/:id/apply"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S10ApplicationConsent />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/applications"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S11MyApplications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/career-assistant"
                element={
                  <ProtectedRoute allowedRoles={['STUDENT']}>
                    <S12AICareerAssistant />
                  </ProtectedRoute>
                }
              />

              {/* Company Authenticated Routes */}
              <Route
                path="/company/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C01CompanyDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/profile"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C02CompanyProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/opportunities"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C03CompanyOpportunityList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/opportunities/create"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C04CreateEditOpportunity />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/opportunities/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C04CreateEditOpportunity />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/opportunities/:id"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C05CompanyOpportunityDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/opportunities/:id/applicants"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C06ApplicantScreeningDirectory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/applicants"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C06ApplicantScreeningDirectory />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/candidates/:id"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C07CandidateReviewDossier />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/interviews/schedule"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C08InterviewScheduling />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/company/pipeline"
                element={
                  <ProtectedRoute allowedRoles={['COMPANY']}>
                    <C09RecruitmentPipeline />
                  </ProtectedRoute>
                }
              />

              {/* Academician Authenticated Routes */}
              <Route
                path="/academician/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A01AcademicianDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/profile"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A02FacultyProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/students"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A03MyStudentsAdvisees />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/students/:id"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A04StudentProgressSkillProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/milestones"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A05ProjectMilestoneReview />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/collaborations"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A06IndustryCollaborationOpportunities />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/collaborations/:id"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A07CollaborationActivityDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/academician/mentorship"
                element={
                  <ProtectedRoute allowedRoles={['ACADEMICIAN']}>
                    <A08MentorshipAcademicFeedback />
                  </ProtectedRoute>
                }
              />

              {/* College Admin Authenticated Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD01AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD02StudentUserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/partners"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD03IndustryPartnerManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/opportunities"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD04OpportunityApproval />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/applications"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD05ApplicationLedger />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD06InstitutionalAnalyticsReports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/collaborations"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD07CollaborationProgramManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['COLLEGE_ADMIN']}>
                    <AD08AdminProfileCollegeSettings />
                  </ProtectedRoute>
                }
              />

              {/* Fallback Catch-All */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;

export type UserRole = 'STUDENT' | 'COMPANY' | 'ACADEMICIAN' | 'COLLEGE_ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED';

export interface Department {
  id: string;
  code: string;
  name: string;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentId: string;
  fullName: string;
  departmentId: string;
  batchYear: number;
  cgpa?: number | null;
  readinessScore?: number | null;
  targetRoleId?: string | null;
  bio?: string | null;
  isProfileComplete: boolean;
  department?: Department;
}

export interface CompanyProfile {
  id: string;
  userId: string;
  companyName: string;
  recruiterName: string;
  industry?: string;
  industrySector?: string;
  websiteUrl: string;
  location?: string;
  headquarters?: string;
  verificationStatus: 'PENDING' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
}

export interface AcademicianProfile {
  id: string;
  userId: string;
  employeeId: string;
  fullName: string;
  departmentId: string;
  designation: string;
  isProfileComplete: boolean;
  department?: Department;
}

export interface CollegeAdminProfile {
  id: string;
  userId: string;
  fullName: string;
  department?: string | null;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  isEmailVerified: boolean;
  collegeId: string;
  createdAt?: string;
  fullName?: string;
  studentProfile?: StudentProfile | null;
  companyProfile?: CompanyProfile | null;
  academicianProfile?: AcademicianProfile | null;
  collegeAdminProfile?: CollegeAdminProfile | null;
}

export interface LoginResponseData {
  accessToken: string;
  user: User;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

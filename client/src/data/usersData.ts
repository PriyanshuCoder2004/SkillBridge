import { useState, useEffect } from 'react';
import { getStoredStudentProfile } from './studentProfileData';
import { getStoredFacultyProfile } from './facultyProfileData';
import { getStoredCompanyProfile } from './companyProfileData';
import { getStoredPartners } from './partnersData';
import { getStoredAdminProfile } from './adminProfileData';
import { api, tokenStore } from '../api/client';

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ACADEMICIAN' | 'COMPANY' | 'COLLEGE_ADMIN';
  roleLabel: string;
  departmentOrCompany: string;
  codeOrId: string;
  status: 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED';
  joinedDate: string;
  phone?: string;
}

const STORAGE_KEY = 'skillbridge_managed_users_v3';
const EVENT_KEY = 'skillbridge_users_updated';

/**
 * Default Seed Users completely synchronized with the College's 10-student cohort,
 * 5 academic faculty members, 6 industry partner liaison accounts, and institutional admin.
 */
export const SEED_MANAGED_USERS: ManagedUser[] = [
  // --- 10 Cohort Students ---
  {
    id: 'usr-std-01',
    name: 'Shikha Nagar',
    email: 'shikhaa.nagar@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS045',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3210',
  },
  {
    id: 'usr-std-02',
    name: 'Priya Sharma',
    email: 'priya.sharma@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS108',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3211',
  },
  {
    id: 'usr-std-03',
    name: 'Rohan Verma',
    email: 'rohan.verma@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Information Technology',
    codeOrId: '2022IT061',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3212',
  },
  {
    id: 'usr-std-04',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS119',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3213',
  },
  {
    id: 'usr-std-05',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Artificial Intelligence & Data Science',
    codeOrId: '2022AI034',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3214',
  },
  {
    id: 'usr-std-06',
    name: 'Kavita Rao',
    email: 'kavita.rao@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Electronics & Communication',
    codeOrId: '2022EC088',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3215',
  },
  {
    id: 'usr-std-07',
    name: 'Aarav Patel',
    email: 'aarav.patel@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS042',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3216',
  },
  {
    id: 'usr-std-08',
    name: 'Sneha Kulkarni',
    email: 'sneha.kulkarni@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Information Technology',
    codeOrId: '2022IT029',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3217',
  },
  {
    id: 'usr-std-09',
    name: 'Neha Gupta',
    email: 'neha.gupta@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS077',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3218',
  },
  {
    id: 'usr-std-10',
    name: 'Rahul Deshmukh',
    email: 'rahul.deshmukh@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Mechanical & Mechatronics',
    codeOrId: '2022ME015',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3219',
  },
  {
    id: 'usr-std-11',
    name: 'Aditya Nair',
    email: 'aditya.nair@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS014',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3220',
  },
  {
    id: 'usr-std-12',
    name: 'Meera Krishnan',
    email: 'meera.krishnan@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS089',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3221',
  },
  {
    id: 'usr-std-13',
    name: 'Karan Malhotra',
    email: 'karan.malhotra@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Information Technology',
    codeOrId: '2022IT044',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3222',
  },
  {
    id: 'usr-std-14',
    name: 'Divya Sen',
    email: 'divya.sen@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Artificial Intelligence & Data Science',
    codeOrId: '2022AI051',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3223',
  },
  {
    id: 'usr-std-15',
    name: 'Arjun Singhania',
    email: 'arjun.singhania@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS132',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3224',
  },
  {
    id: 'usr-std-16',
    name: 'Pooja Hegde',
    email: 'pooja.hegde@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Information Technology',
    codeOrId: '2022IT018',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3225',
  },
  {
    id: 'usr-std-17',
    name: 'Tanmay Bhatia',
    email: 'tanmay.bhatia@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Electronics & Communication',
    codeOrId: '2022EC063',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3226',
  },
  {
    id: 'usr-std-18',
    name: 'Ishita Banerjee',
    email: 'ishita.banerjee@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS091',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3227',
  },
  {
    id: 'usr-std-19',
    name: 'Siddharth Mehta',
    email: 'siddharth.mehta@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Artificial Intelligence & Data Science',
    codeOrId: '2022AI022',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3228',
  },
  {
    id: 'usr-std-20',
    name: 'Ritu Choudhary',
    email: 'ritu.choudhary@apex.edu',
    role: 'STUDENT',
    roleLabel: 'Undergraduate Student',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: '2022CS104',
    status: 'ACTIVE',
    joinedDate: 'Aug 2024',
    phone: '+91 (98) 7654-3229',
  },

  // --- 5 Academic Faculty Members ---
  {
    id: 'usr-fac-01',
    name: 'Dr. Aris Thorne',
    email: 'aris.thorne@apex.edu',
    role: 'ACADEMICIAN',
    roleLabel: 'Associate Professor & Advisee Chair',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: 'FAC-2024-ENG-089',
    status: 'ACTIVE',
    joinedDate: 'Jul 2021',
    phone: '+91 (80) 4123-9001',
  },
  {
    id: 'usr-fac-02',
    name: 'Dr. Shikha',
    email: 'shikha.faculty@apex.edu',
    role: 'ACADEMICIAN',
    roleLabel: 'Assistant Professor & AI Lead',
    departmentOrCompany: 'Artificial Intelligence & Data Science',
    codeOrId: 'FAC-2024-AI-012',
    status: 'ACTIVE',
    joinedDate: 'Aug 2022',
    phone: '+91 (80) 4123-9002',
  },
  {
    id: 'usr-fac-03',
    name: 'Dr. Sunita Mehra',
    email: 'sunita.mehra@apex.edu',
    role: 'ACADEMICIAN',
    roleLabel: 'Professor & Systems Architecture Lead',
    departmentOrCompany: 'Computer Science & Engineering',
    codeOrId: 'FAC-2023-CS-044',
    status: 'ACTIVE',
    joinedDate: 'Jan 2020',
    phone: '+91 (80) 4123-9003',
  },
  {
    id: 'usr-fac-04',
    name: 'Prof. Rajesh Nambiar',
    email: 'rajesh.nambiar@apex.edu',
    role: 'ACADEMICIAN',
    roleLabel: 'Associate Professor',
    departmentOrCompany: 'Electronics & Communication',
    codeOrId: 'FAC-2022-EC-019',
    status: 'ACTIVE',
    joinedDate: 'Aug 2021',
    phone: '+91 (80) 4123-9004',
  },
  {
    id: 'usr-fac-05',
    name: 'Dr. Emily Watson',
    email: 'emily.watson@apex.edu',
    role: 'ACADEMICIAN',
    roleLabel: 'Assistant Professor & Systems Lead',
    departmentOrCompany: 'Information Technology',
    codeOrId: 'FAC-2024-DS-071',
    status: 'ACTIVE',
    joinedDate: 'Sep 2023',
    phone: '+91 (80) 4123-9005',
  },

  // --- 6 Corporate Industry Partners ---
  {
    id: 'usr-cmp-01',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@datascalesystems.io',
    role: 'COMPANY',
    roleLabel: 'Talent Acquisition Director',
    departmentOrCompany: 'DataScale Systems',
    codeOrId: 'PRT-2026-072',
    status: 'ACTIVE',
    joinedDate: 'Oct 2026',
    phone: '+1 (617) 555-0194',
  },
  {
    id: 'usr-cmp-02',
    name: 'Rajesh K. Menon',
    email: 'rajesh.menon@cloudsphere.tech',
    role: 'COMPANY',
    roleLabel: 'Campus Recruitment Liaison',
    departmentOrCompany: 'CloudSphere Technologies',
    codeOrId: 'PRT-2026-044',
    status: 'ACTIVE',
    joinedDate: 'Oct 2026',
    phone: '+91 (80) 4123-4567',
  },
  {
    id: 'usr-cmp-03',
    name: 'Dr. Vikram Sethi',
    email: 'vikram.sethi@nexushealth.ai',
    role: 'COMPANY',
    roleLabel: 'VP Research & Academic Partnerships',
    departmentOrCompany: 'Nexus Health AI',
    codeOrId: 'PRT-2026-088',
    status: 'PENDING_APPROVAL',
    joinedDate: 'Oct 2026',
    phone: '+1 (415) 555-0812',
  },
  {
    id: 'usr-cmp-04',
    name: 'Elena Rostova',
    email: 'elena.rostova@quantumleap.ai',
    role: 'COMPANY',
    roleLabel: 'Head of Autonomous Lab Partnerships',
    departmentOrCompany: 'QuantumLeap Robotics',
    codeOrId: 'PRT-2026-091',
    status: 'PENDING_APPROVAL',
    joinedDate: 'Oct 2026',
    phone: '+1 (408) 555-0992',
  },
  {
    id: 'usr-cmp-05',
    name: 'Marcus Chen',
    email: 'marcus.chen@robotech-automation.com',
    role: 'COMPANY',
    roleLabel: 'Senior Director University Outreach',
    departmentOrCompany: 'RoboTech Automation',
    codeOrId: 'PRT-2026-065',
    status: 'ACTIVE',
    joinedDate: 'Sep 2026',
    phone: '+1 (312) 555-4421',
  },
  {
    id: 'usr-cmp-06',
    name: 'Aarti Singhal',
    email: 'aarti.singhal@apexfintech.in',
    role: 'COMPANY',
    roleLabel: 'Head of Campus Engineering',
    departmentOrCompany: 'FinTech Global Systems',
    codeOrId: 'PRT-2026-077',
    status: 'ACTIVE',
    joinedDate: 'Sep 2026',
    phone: '+91 (22) 6789-0123',
  },

  // --- 1 Institutional College Admin ---
  {
    id: 'usr-adm-01',
    name: 'Dean Dr. M. Roy',
    email: 'admin.placement@apex.edu',
    role: 'COLLEGE_ADMIN',
    roleLabel: 'Placement Cell Dean & Authority',
    departmentOrCompany: 'Sagar Institute Of Science & Technology',
    codeOrId: 'ADM-APEX-001',
    status: 'ACTIVE',
    joinedDate: 'Jan 2020',
    phone: '+91 (80) 4123-0001',
  },
];

/**
 * Reads stored users from localStorage or returns seed users.
 * Automatically migrates legacy 7 mock users to the comprehensive 22-user grounded cohort,
 * and synchronizes with dynamic student, faculty, and company profiles.
 */
export function getStoredManagedUsers(): ManagedUser[] {
  let list = SEED_MANAGED_USERS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Detect legacy mock entries or incomplete cohort
        const isLegacyOrIncomplete =
          parsed.length !== SEED_MANAGED_USERS.length ||
          parsed.some((u: any) => u.id === 'usr-01' || u.id === 'usr-07');

        if (isLegacyOrIncomplete) {
          list = SEED_MANAGED_USERS;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } else {
          list = parsed;
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_MANAGED_USERS));
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_MANAGED_USERS));
    }
  } catch (err) {
    console.warn('Error reading stored managed users:', err);
  }

  // Synchronize active profile changes
  const student = getStoredStudentProfile();
  const faculty = getStoredFacultyProfile();
  const company = getStoredCompanyProfile();
  const partners = getStoredPartners();
  const admin = getStoredAdminProfile();

  return list.map((user) => {
    // Sync active student profile
    if (user.role === 'STUDENT' && (user.id === 'usr-std-01' || user.codeOrId === student.studentId)) {
      return {
        ...user,
        name: student.fullName || user.name,
        departmentOrCompany: student.department || user.departmentOrCompany,
        codeOrId: student.studentId || user.codeOrId,
      };
    }

    // Sync active faculty profile
    if (user.role === 'ACADEMICIAN' && (user.id === 'usr-fac-01' || user.codeOrId === faculty.employeeCode)) {
      return {
        ...user,
        name: faculty.fullName || user.name,
        departmentOrCompany: faculty.department || user.departmentOrCompany,
        codeOrId: faculty.employeeCode || user.codeOrId,
        roleLabel: faculty.title || user.roleLabel,
      };
    }

    // Sync active company profile & partners status
    if (user.role === 'COMPANY') {
      const matchingPartner = partners.find(
        (p) => p.ref === user.codeOrId || p.name.toLowerCase() === user.departmentOrCompany.toLowerCase()
      );
      if (matchingPartner) {
        return {
          ...user,
          status: matchingPartner.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING_APPROVAL',
        };
      }
      if (user.departmentOrCompany.toLowerCase() === company.companyName.toLowerCase()) {
        return {
          ...user,
          status: company.verificationStatus === 'APPROVED' ? 'ACTIVE' : 'PENDING_APPROVAL',
        };
      }
    }

    // Sync active admin profile
    if (user.role === 'COLLEGE_ADMIN' || user.id === 'usr-adm-01') {
      return {
        ...user,
        name: admin.fullName || user.name,
        email: admin.email || user.email,
        roleLabel: admin.designation || user.roleLabel,
      };
    }

    return user;
  });
}

/**
 * Persists the user list to localStorage and triggers cross-component updates.
 */
export function saveManagedUsers(list: ManagedUser[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving managed users:', err);
  }
}

export async function syncManagedUsersFromBackend(): Promise<ManagedUser[]> {
  if (!tokenStore.get()) return getStoredManagedUsers();
  try {
    const res = await api.get<{ users: ManagedUser[] }>('/admin/users');
    if (res.success && Array.isArray(res.data?.users) && res.data.users.length > 0) {
      saveManagedUsers(res.data.users);
      return res.data.users;
    }
  } catch (err) {
    console.warn('Managed users backend sync skipped:', err);
  }
  return getStoredManagedUsers();
}

/**
 * Adds a new managed user and dispatches live update event.
 */
export function addManagedUser(user: Omit<ManagedUser, 'id' | 'joinedDate'>): ManagedUser {
  const current = getStoredManagedUsers();
  const rolePrefix =
    user.role === 'STUDENT'
      ? 'std'
      : user.role === 'ACADEMICIAN'
      ? 'fac'
      : user.role === 'COMPANY'
      ? 'cmp'
      : 'adm';

  const newUser: ManagedUser = {
    ...user,
    id: `usr-${rolePrefix}-${Date.now().toString().slice(-4)}`,
    joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  };

  const nextList = [newUser, ...current];
  saveManagedUsers(nextList);

  if (tokenStore.get()) {
    api
      .post('/admin/users', user)
      .then(() => syncManagedUsersFromBackend())
      .catch((err) => console.warn('User PostgreSQL create error:', err));
  }
  return newUser;
}

/**
 * Removes a managed user by ID.
 */
export function deleteManagedUser(userId: string): void {
  const current = getStoredManagedUsers();
  const nextList = current.filter((u) => u.id !== userId);
  saveManagedUsers(nextList);

  if (tokenStore.get()) {
    api
      .delete(`/admin/users/${userId}`)
      .then(() => syncManagedUsersFromBackend())
      .catch((err) => console.warn('User PostgreSQL delete error:', err));
  }
}

/**
 * Toggles a user's active/suspended status or approves pending user.
 */
export function toggleManagedUserStatus(userId: string): ManagedUser | undefined {
  const current = getStoredManagedUsers();
  let updatedUser: ManagedUser | undefined;

  const nextList = current.map((u) => {
    if (u.id === userId) {
      const nextStatus: ManagedUser['status'] =
        u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      updatedUser = { ...u, status: nextStatus };
      return updatedUser;
    }
    return u;
  });

  saveManagedUsers(nextList);
  if (tokenStore.get() && updatedUser) {
    api
      .patch(`/admin/users/${userId}/status`, { status: updatedUser.status })
      .then(() => syncManagedUsersFromBackend())
      .catch((err) => console.warn('User status PostgreSQL update error:', err));
  }
  return updatedUser;
}

/**
 * Resets user directory to the complete 22-user grounded cohort.
 */
export function resetManagedUsers(): ManagedUser[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_MANAGED_USERS));
  window.dispatchEvent(new Event(EVENT_KEY));
  return getStoredManagedUsers();
}

/**
 * Reactive hook providing live synchronization across Admin Dashboard, User Management,
 * and multi-role operations with instant reactive counts.
 */
export function useManagedUsers() {
  const [users, setUsers] = useState<ManagedUser[]>(() => getStoredManagedUsers());

  useEffect(() => {
    // Initial sync from localStorage and PostgreSQL backend
    setUsers(getStoredManagedUsers());
    if (tokenStore.get()) {
      syncManagedUsersFromBackend();
    }

    const sync = () => {
      setUsers(getStoredManagedUsers());
    };

    window.addEventListener(EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    window.addEventListener('skillbridge_student_profile_updated', sync);
    window.addEventListener('skillbridge_faculty_profile_updated', sync);
    window.addEventListener('skillbridge_industry_partners_updated', sync);
    window.addEventListener('skillbridge_admin_profile_updated', sync);

    return () => {
      window.removeEventListener(EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
      window.removeEventListener('skillbridge_student_profile_updated', sync);
      window.removeEventListener('skillbridge_faculty_profile_updated', sync);
      window.removeEventListener('skillbridge_industry_partners_updated', sync);
      window.removeEventListener('skillbridge_admin_profile_updated', sync);
    };
  }, []);

  const studentCount = users.filter((u) => u.role === 'STUDENT').length;
  const facultyCount = users.filter((u) => u.role === 'ACADEMICIAN').length;
  const companyCount = users.filter((u) => u.role === 'COMPANY').length;
  const adminCount = users.filter((u) => u.role === 'COLLEGE_ADMIN').length;
  const activeCount = users.filter((u) => u.status === 'ACTIVE').length;
  const pendingCount = users.filter((u) => u.status === 'PENDING_APPROVAL').length;
  const suspendedCount = users.filter((u) => u.status === 'SUSPENDED').length;

  const addUser = (newUser: Omit<ManagedUser, 'id' | 'joinedDate'>) => {
    const created = addManagedUser(newUser);
    setUsers(getStoredManagedUsers());
    return created;
  };

  const deleteUser = (userId: string) => {
    deleteManagedUser(userId);
    setUsers(getStoredManagedUsers());
  };

  const toggleStatus = (userId: string) => {
    const res = toggleManagedUserStatus(userId);
    setUsers(getStoredManagedUsers());
    return res;
  };

  const resetUsers = () => {
    resetManagedUsers();
    setUsers(getStoredManagedUsers());
  };

  return {
    users,
    totalCount: users.length,
    studentCount,
    facultyCount,
    companyCount,
    adminCount,
    activeCount,
    pendingCount,
    suspendedCount,
    addUser,
    deleteUser,
    toggleStatus,
    resetUsers,
  };
}

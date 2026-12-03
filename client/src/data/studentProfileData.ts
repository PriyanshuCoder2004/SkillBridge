import { useState, useEffect } from 'react';
import { api } from '../api/client';

export interface StudentBasicProfile {
  userId?: string;
  fullName: string;
  studentId: string; // Roll No / Enrolment ID
  department: string; // Academic Branch / Department
  batchYear: number; // e.g. 2026
  academicYear: string; // e.g. '3rd Year (B.Tech)'
  collegeName: string; // e.g. 'Sagar Institute Of Science & Technology'
  cgpa: number;
  email: string;
  readinessScore?: number;
  readinessBand?: 'Advanced Milestone' | 'Intermediate Milestone' | 'Developing Milestone' | 'Introductory Milestone';
}

export const BRANCH_OPTIONS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
];

export const ACADEMIC_YEAR_OPTIONS = [
  '1st Year (B.Tech)',
  '2nd Year (B.Tech)',
  '3rd Year (B.Tech)',
  '4th Year (B.Tech)',
  'Postgraduate (M.Tech / MCA)',
];

export const EMPTY_STUDENT_PROFILE: StudentBasicProfile = {
  fullName: '',
  studentId: '',
  department: 'Computer Science & Engineering',
  batchYear: 2026,
  academicYear: '3rd Year (B.Tech)',
  collegeName: 'Sagar Institute Of Science & Technology',
  cgpa: 0,
  email: '',
  readinessScore: 0,
  readinessBand: 'Introductory Milestone',
};

export const DEFAULT_STUDENT_PROFILE: StudentBasicProfile = {
  fullName: 'Shikhaa Nagar',
  studentId: '2022CS045',
  department: 'Computer Science & Engineering',
  batchYear: 2026,
  academicYear: '3rd Year (B.Tech)',
  collegeName: 'Sagar Institute Of Science & Technology',
  cgpa: 7.8,
  email: 'shikhaa.nagar@apex.edu',
  readinessScore: 79.8,
  readinessBand: 'Intermediate Milestone',
};

const STORAGE_KEY = 'skillbridge_student_profile';
const EVENT_KEY = 'skillbridge_student_profile_updated';

export function computeReadinessBand(score: number): StudentBasicProfile['readinessBand'] {
  if (score >= 80) return 'Advanced Milestone';
  if (score >= 60) return 'Intermediate Milestone';
  if (score > 0) return 'Developing Milestone';
  return 'Introductory Milestone';
}

export function clearStudentProfileCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('skillbridge_latest_attempt');
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.warn('Error clearing student profile cache:', err);
  }
}

export function syncStudentProfileFromAuthUser(authUser: any): void {
  if (!authUser || authUser.role !== 'STUDENT') return;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const existing = raw ? (JSON.parse(raw) as Partial<StudentBasicProfile>) : null;
    const isSameUser = Boolean(existing?.userId && existing.userId === authUser.id);

    if (existing?.userId && existing.userId !== authUser.id) {
      localStorage.removeItem('skillbridge_latest_attempt');
    }

    const sp = authUser.studentProfile;
    const score = typeof sp?.readinessScore === 'number' ? sp.readinessScore : 0;

    const synced: StudentBasicProfile = {
      userId: authUser.id,
      fullName: sp?.fullName || authUser.fullName || '',
      studentId: sp?.studentId || '',
      department: sp?.department?.name || (isSameUser ? existing?.department : '') || 'Computer Science & Engineering',
      batchYear: sp?.batchYear || (isSameUser ? existing?.batchYear : undefined) || 2026,
      academicYear: (isSameUser ? existing?.academicYear : undefined) || '3rd Year (B.Tech)',
      collegeName: (isSameUser ? existing?.collegeName : undefined) || 'Sagar Institute Of Science & Technology',
      cgpa: typeof sp?.cgpa === 'number' ? sp.cgpa : 0,
      email: authUser.email || '',
      readinessScore: score,
      readinessBand: computeReadinessBand(score),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(synced));
    window.dispatchEvent(new Event(EVENT_KEY));
    window.dispatchEvent(new Event('skillbridge_advisees_updated'));
    window.dispatchEvent(new Event('skillbridge_applications_updated'));
  } catch (err) {
    console.warn('Error syncing student profile from auth user:', err);
  }
}

export function getStoredStudentProfile(): StudentBasicProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...EMPTY_STUDENT_PROFILE, ...parsed };
    }
  } catch (err) {
    console.warn('Error reading stored student profile:', err);
  }
  return EMPTY_STUDENT_PROFILE;
}

export function saveStudentProfile(
  updated: Partial<StudentBasicProfile>,
  syncToBackend = true
): StudentBasicProfile {
  const current = getStoredStudentProfile();
  const nextProfile: StudentBasicProfile = {
    ...current,
    ...updated,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    window.dispatchEvent(new Event(EVENT_KEY));
    window.dispatchEvent(new Event('skillbridge_advisees_updated'));
    window.dispatchEvent(new Event('skillbridge_applications_updated'));

    // Persist editable profile fields directly to PostgreSQL database via PUT API
    if (syncToBackend) {
      api
        .put('/student/profile', {
          fullName: nextProfile.fullName,
          studentId: nextProfile.studentId,
          cgpa: nextProfile.cgpa,
          bio: `Third-year ${nextProfile.department} student at ${nextProfile.collegeName}.`,
        })
        .catch((err: any) => {
          console.warn('Backend sync for student profile:', err?.message || err);
        });
    }
  } catch (err) {
    console.error('Error saving student profile:', err);
  }
  return nextProfile;
}

export function getInitials(name?: string): string {
  if (!name || !name.trim()) return 'SN';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function useStudentProfile() {
  const [profile, setProfile] = useState<StudentBasicProfile>(getStoredStudentProfile);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(getStoredStudentProfile());
    };

    // Attempt live readiness sync from PostgreSQL backend
    api.get<{ readiness: { overallScore: number; milestoneBand: any } }>('/student/readiness')
      .then((res) => {
        if (res.success && res.data?.readiness) {
          const score = res.data.readiness.overallScore;
          const band = res.data.readiness.milestoneBand;
          const cur = getStoredStudentProfile();
          if (cur.userId && cur.readinessScore !== score) {
            saveStudentProfile({ readinessScore: score, readinessBand: band }, false);
          }
        }
      })
      .catch(() => {
        // Silently continue if unauthenticated or offline
      });

    window.addEventListener(EVENT_KEY, syncProfile);
    window.addEventListener('storage', syncProfile);

    return () => {
      window.removeEventListener(EVENT_KEY, syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const updateProfile = (changes: Partial<StudentBasicProfile>) => {
    const saved = saveStudentProfile(changes);
    setProfile(saved);
    return saved;
  };

  return {
    profile,
    updateProfile,
    getInitials: (name?: string) => getInitials(name || profile.fullName),
  };
}

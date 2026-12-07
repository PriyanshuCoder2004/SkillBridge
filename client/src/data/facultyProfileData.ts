import { useState, useEffect } from 'react';
import { api, tokenStore } from '../api/client';

export interface CourseAssignment {
  code: string;
  name: string;
  term: string;
  enrolledStudents: number;
  credits: number;
  syllabusMapped: boolean;
}

export interface FacultyProfile {
  id: string;
  fullName: string;
  title: string;
  department: string;
  collegeName: string;
  employeeCode: string;
  email: string;
  officeLocation: string;
  advisingHours: string;
  bio: string;
  tenuredStatus: string;
  joinedYear: string;
  profileCompleteness: number;
  researchClusters: string[];
  qualifications: {
    degree: string;
    institution: string;
    year: string;
    specialization: string;
  }[];
  coursesTaught: CourseAssignment[];
  collaborationPreferences: {
    facultyDevelopment: boolean;
    jointResearch: boolean;
    industryConsultancy: boolean;
    guestLectures: boolean;
    studentCapstoneCoAdvising: boolean;
  };
  externalProfiles: {
    googleScholar?: string;
    orcid?: string;
    github?: string;
    linkedin?: string;
  };
}

export const DEFAULT_FACULTY_PROFILE: FacultyProfile = {
  id: 'FAC-2024-ENG-089',
  fullName: 'Dr. Aris Thorne',
  title: 'Associate Professor',
  department: 'Department of Computer Science & Engineering',
  collegeName: 'Sagar Institute Of Science & Technology',
  employeeCode: 'FAC-2024-ENG-089',
  email: 'aris.thorne@apex.edu',
  officeLocation: 'Room 412, CS Innovation Wing, North Quad Complex',
  advisingHours: 'Tue & Thu: 14:00 – 16:30 (Hybrid / CS Lab 4B)',
  bio: 'Specializing in distributed systems, asynchronous event runtimes, and concurrent telemetry pipelines. Chair of Systems & Concurrency Curriculum Cell at Sagar Institute Of Science & Technology, advising final-year capstones and mentoring engineering cohorts.',
  tenuredStatus: 'Tenured Faculty Member',
  joinedYear: '2021',
  profileCompleteness: 88,
  researchClusters: [
    'Distributed Systems & Microservices',
    'Asynchronous Event Runtimes & Node.js',
    'Fault-Tolerant High-Throughput Pipelines',
    'Edge Telemetry & Stream Processing',
  ],
  qualifications: [
    {
      degree: 'Ph.D. in Computer Science',
      institution: 'Indian Institute of Technology (IIT) Delhi',
      year: '2019',
      specialization: 'Distributed Concurrency Models & Scalable Systems',
    },
    {
      degree: 'M.Tech in Software Engineering',
      institution: 'National Institute of Technology (NIT) Surathkal',
      year: '2014',
      specialization: 'Systems Architecture & Operating Systems',
    },
    {
      degree: 'B.Tech in Computer Science',
      institution: 'Sagar Institute Of Science & Technology',
      year: '2011',
      specialization: 'Computer Science & Engineering',
    },
  ],
  coursesTaught: [
    {
      code: 'CS-304',
      name: 'Systems Programming & Concurrency',
      term: 'Fall 2026',
      enrolledStudents: 64,
      credits: 4,
      syllabusMapped: true,
    },
    {
      code: 'CS-301',
      name: 'Advanced Data Structures & Algorithms',
      term: 'Fall 2026',
      enrolledStudents: 72,
      credits: 4,
      syllabusMapped: true,
    },
    {
      code: 'CS-402',
      name: 'Distributed Cloud Architectures',
      term: 'Spring 2026',
      enrolledStudents: 58,
      credits: 3,
      syllabusMapped: true,
    },
  ],
  collaborationPreferences: {
    facultyDevelopment: true,
    jointResearch: true,
    industryConsultancy: true,
    guestLectures: true,
    studentCapstoneCoAdvising: true,
  },
  externalProfiles: {
    googleScholar: 'scholar.google.com/citations?user=aristhorne',
    orcid: '0000-0002-1825-0097',
    github: 'github.com/aristhorne-research',
    linkedin: 'linkedin.com/in/aristhorne',
  },
};

const STORAGE_KEY = 'skillbridge_faculty_profile';
const EVENT_KEY = 'skillbridge_faculty_profile_updated';

export function getStoredFacultyProfile(): FacultyProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_FACULTY_PROFILE, ...parsed };
    }
  } catch (err) {
    console.warn('Error reading stored faculty profile:', err);
  }
  return DEFAULT_FACULTY_PROFILE;
}

export function saveFacultyProfile(updated: Partial<FacultyProfile>): FacultyProfile {
  const current = getStoredFacultyProfile();
  const nextProfile: FacultyProfile = {
    ...current,
    ...updated,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving faculty profile:', err);
  }
  return nextProfile;
}

export async function syncFacultyProfileFromBackend(): Promise<FacultyProfile> {
  if (!tokenStore.get()) return getStoredFacultyProfile();
  try {
    const res = await api.get<{ profile: FacultyProfile }>('/academician/profile');
    if (res.success && res.data?.profile) {
      return saveFacultyProfile(res.data.profile);
    }
  } catch (err) {
    console.warn('Faculty profile backend sync skipped:', err);
  }
  return getStoredFacultyProfile();
}

export function useFacultyProfile() {
  const [profile, setProfile] = useState<FacultyProfile>(getStoredFacultyProfile);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(getStoredFacultyProfile());
    };

    if (tokenStore.get()) {
      syncFacultyProfileFromBackend();
    }

    window.addEventListener(EVENT_KEY, syncProfile);
    window.addEventListener('storage', syncProfile);

    return () => {
      window.removeEventListener(EVENT_KEY, syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const updateProfile = (changes: Partial<FacultyProfile>) => {
    const saved = saveFacultyProfile(changes);
    setProfile(saved);
    if (tokenStore.get()) {
      api
        .put<{ profile: FacultyProfile }>('/academician/profile', saved)
        .then((res) => {
          if (res.success && res.data?.profile) {
            saveFacultyProfile(res.data.profile);
          }
        })
        .catch((err) => {
          console.warn('Faculty profile PostgreSQL update error:', err);
        });
    }
    return saved;
  };

  return {
    profile,
    updateProfile,
  };
}

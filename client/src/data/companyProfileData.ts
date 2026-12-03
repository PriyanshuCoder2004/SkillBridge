import { useState, useEffect } from 'react';

export interface CompanyProfileData {
  companyName: string;
  recruiterName: string;
  recruiterTitle: string;
  recruiterEmail: string;
  recruiterPhone: string;
  industry: string;
  website: string;
  location: string;
  bio: string;
  verificationStatus: 'APPROVED' | 'PENDING' | 'ACTION_REQUIRED';
}

export const DEFAULT_COMPANY_PROFILE: CompanyProfileData = {
  companyName: 'DataScale Systems',
  recruiterName: 'Sarah Jenkins',
  recruiterTitle: 'Director of University Talent Acquisition',
  recruiterEmail: 'sarah.jenkins@datascalesystems.io',
  recruiterPhone: '+1 (617) 555-0194',
  industry: 'Enterprise Cloud & Data Telemetry',
  website: 'https://datascalesystems.io',
  location: 'Boston, MA & Bangalore Hub',
  bio: 'DataScale Systems specializes in distributed streaming telemetry, high-throughput microservices monitoring, and campus-integrated data infrastructure. We partner with higher-ed institutions for competitive internship opportunities and research mentorship.',
  verificationStatus: 'APPROVED',
};

const STORAGE_KEY = 'skillbridge_company_profile';
const EVENT_KEY = 'skillbridge_company_profile_updated';

export function getStoredCompanyProfile(): CompanyProfileData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_COMPANY_PROFILE, ...parsed };
    }
  } catch (err) {
    console.warn('Error reading stored company profile:', err);
  }
  return DEFAULT_COMPANY_PROFILE;
}

export function saveCompanyProfile(updated: Partial<CompanyProfileData>): CompanyProfileData {
  const current = getStoredCompanyProfile();
  const nextProfile: CompanyProfileData = {
    ...current,
    ...updated,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.error('Error saving company profile:', err);
  }
  return nextProfile;
}

export function getCompanyInitials(name?: string): string {
  if (!name || !name.trim()) return 'DS';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function useCompanyProfile() {
  const [profile, setProfile] = useState<CompanyProfileData>(getStoredCompanyProfile);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(getStoredCompanyProfile());
    };

    window.addEventListener(EVENT_KEY, syncProfile);
    window.addEventListener('storage', syncProfile);

    return () => {
      window.removeEventListener(EVENT_KEY, syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const updateProfile = (changes: Partial<CompanyProfileData>) => {
    const saved = saveCompanyProfile(changes);
    setProfile(saved);
    return saved;
  };

  return {
    profile,
    updateProfile,
    getInitials: () => getCompanyInitials(profile.companyName),
  };
}

import { useState, useEffect } from 'react';
import { api, tokenStore } from '../api/client';

export interface CompanyProfileData {
  userId?: string;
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

export const EMPTY_COMPANY_PROFILE: CompanyProfileData = {
  companyName: '',
  recruiterName: '',
  recruiterTitle: 'University Talent Acquisition',
  recruiterEmail: '',
  recruiterPhone: '',
  industry: '',
  website: '',
  location: '',
  bio: '',
  verificationStatus: 'PENDING',
};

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

export function clearCompanyProfileCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.warn('Error clearing company profile cache:', err);
  }
}

export function syncCompanyProfileFromAuthUser(authUser: any): void {
  if (!authUser || authUser.role !== 'COMPANY') return;
  try {
    const cp = authUser.companyProfile;
    const rawStatus = String(cp?.verificationStatus || 'PENDING').toUpperCase();
    const verificationStatus: CompanyProfileData['verificationStatus'] =
      rawStatus === 'APPROVED' ? 'APPROVED' : rawStatus === 'REJECTED' ? 'ACTION_REQUIRED' : 'PENDING';

    const synced: CompanyProfileData = {
      userId: authUser.id,
      companyName: cp?.companyName || authUser.fullName || '',
      recruiterName: cp?.recruiterName || authUser.fullName || '',
      recruiterTitle: 'University Talent Acquisition',
      recruiterEmail: authUser.email || '',
      recruiterPhone: cp?.recruiterPhone || '',
      industry: cp?.industrySector || cp?.industry || '',
      website: cp?.websiteUrl || '',
      location: cp?.headquarters || cp?.location || '',
      bio: `${cp?.companyName || 'Industry Partner'} verified campus recruiting partner.`,
      verificationStatus,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(synced));
    window.dispatchEvent(new Event(EVENT_KEY));
  } catch (err) {
    console.warn('Error syncing company profile:', err);
  }
}

export function getStoredCompanyProfile(): CompanyProfileData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...EMPTY_COMPANY_PROFILE, ...parsed };
    }
  } catch (err) {
    console.warn('Error reading stored company profile:', err);
  }
  return EMPTY_COMPANY_PROFILE;
}

export function saveCompanyProfile(
  updated: Partial<CompanyProfileData>,
  syncToBackend = true
): CompanyProfileData {
  const current = getStoredCompanyProfile();
  const nextProfile: CompanyProfileData = {
    ...current,
    ...updated,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    window.dispatchEvent(new Event(EVENT_KEY));

    if (syncToBackend && tokenStore.get()) {
      api
        .put('/company/profile', {
          companyName: nextProfile.companyName,
          industrySector: nextProfile.industry,
          websiteUrl: nextProfile.website,
          headquarters: nextProfile.location,
          recruiterName: nextProfile.recruiterName,
          recruiterPhone: nextProfile.recruiterPhone,
        })
        .catch((err: any) => {
          console.warn('Backend sync for company profile:', err?.message || err);
        });
    }
  } catch (err) {
    console.error('Error saving company profile:', err);
  }
  return nextProfile;
}

export function getCompanyInitials(name?: string): string {
  if (!name || !name.trim()) return 'CO';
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

    if (tokenStore.get()) {
      api
        .get<{ company: any }>('/company/profile')
        .then((res) => {
          if (res.success && res.data?.company) {
            const cp = res.data.company;
            const rawStatus = String(cp.verificationStatus || 'PENDING').toUpperCase();
            saveCompanyProfile(
              {
                companyName: cp.companyName || '',
                recruiterName: cp.recruiterName || '',
                recruiterEmail: cp.recruiterEmail || getStoredCompanyProfile().recruiterEmail,
                recruiterPhone: cp.recruiterPhone || '',
                industry: cp.industrySector || '',
                website: cp.websiteUrl || '',
                location: cp.headquarters || '',
                verificationStatus:
                  rawStatus === 'APPROVED'
                    ? 'APPROVED'
                    : rawStatus === 'REJECTED'
                    ? 'ACTION_REQUIRED'
                    : 'PENDING',
              },
              false
            );
          }
        })
        .catch(() => {});
    }

    window.addEventListener(EVENT_KEY, syncProfile);
    window.addEventListener('storage', syncProfile);

    return () => {
      window.removeEventListener(EVENT_KEY, syncProfile);
      window.removeEventListener('storage', syncProfile);
    };
  }, []);

  const updateProfile = (changes: Partial<CompanyProfileData>) => {
    const saved = saveCompanyProfile(changes, true);
    setProfile(saved);
    return saved;
  };

  return {
    profile,
    updateProfile,
    getInitials: () => getCompanyInitials(profile.companyName),
  };
}

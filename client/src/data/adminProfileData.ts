import { useState, useEffect } from 'react';
import { api, tokenStore } from '../api/client';

export interface CollegeAdminProfile {
  fullName: string;
  designation: string;
  email: string;
  collegeName: string;
  collegeCode: string;
  academicTerm: string;
  officePhone: string;
  officeLocation: string;
}

export const DEFAULT_ADMIN_PROFILE: CollegeAdminProfile = {
  fullName: 'Dean Dr. M. Roy',
  designation: 'Dean of Training & Placement / Institutional Admin',
  email: 'admin.placement@apex.edu',
  collegeName: 'Sagar Institute Of Science & Technology',
  collegeCode: 'SISTec-2026',
  academicTerm: 'Fall 2026',
  officePhone: '+91 (80) 4123-9000',
  officeLocation: 'Room 204, Administrative Block, SISTec Campus',
};

const STORAGE_KEY = 'skillbridge_admin_profile_v2';
const EVENT_KEY = 'skillbridge_admin_profile_updated';

export function getStoredAdminProfile(): CollegeAdminProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.fullName && parsed.fullName.includes('Rajeshwar')) {
        parsed.fullName = 'Dean Dr. M. Roy';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return { ...DEFAULT_ADMIN_PROFILE, ...parsed };
    }
  } catch (err) {
    console.warn('Error reading stored admin profile:', err);
  }
  return DEFAULT_ADMIN_PROFILE;
}

export function saveAdminProfile(profile: Partial<CollegeAdminProfile>): CollegeAdminProfile {
  try {
    const current = getStoredAdminProfile();
    const updated: CollegeAdminProfile = { ...current, ...profile };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(EVENT_KEY));
    return updated;
  } catch (err) {
    console.error('Error saving admin profile:', err);
    return DEFAULT_ADMIN_PROFILE;
  }
}

export async function syncAdminProfileFromBackend(): Promise<CollegeAdminProfile> {
  if (!tokenStore.get()) return getStoredAdminProfile();
  try {
    const res = await api.get<{ profile: CollegeAdminProfile }>('/admin/profile');
    if (res.success && res.data?.profile) {
      return saveAdminProfile(res.data.profile);
    }
  } catch (err) {
    console.warn('Admin profile backend sync skipped:', err);
  }
  return getStoredAdminProfile();
}

export function useAdminProfile() {
  const [profile, setProfile] = useState<CollegeAdminProfile>(getStoredAdminProfile);

  useEffect(() => {
    const sync = () => setProfile(getStoredAdminProfile());
    if (tokenStore.get()) {
      syncAdminProfileFromBackend();
    }
    window.addEventListener(EVENT_KEY, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT_KEY, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const updateProfile = (data: Partial<CollegeAdminProfile>) => {
    const saved = saveAdminProfile(data);
    if (tokenStore.get()) {
      api
        .put<{ profile: CollegeAdminProfile }>('/admin/profile', data)
        .then((res) => {
          if (res.success && res.data?.profile) {
            saveAdminProfile(res.data.profile);
          }
        })
        .catch((err) => {
          console.warn('Admin profile PostgreSQL update error:', err);
        });
    }
    return saved;
  };

  return { profile, updateProfile };
}

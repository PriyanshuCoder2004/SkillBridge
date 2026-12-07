import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, ApiResponse } from '../types/auth';
import { api, tokenStore } from '../api/client';
import { saveFacultyProfile, syncFacultyProfileFromBackend } from '../data/facultyProfileData';
import { syncAdminProfileFromBackend } from '../data/adminProfileData';
import { syncCollaborationsFromBackend } from '../data/collaborationData';
import {
  syncStudentProfileFromAuthUser,
  clearStudentProfileCache,
} from '../data/studentProfileData';
import {
  syncCompanyProfileFromAuthUser,
  clearCompanyProfileCache,
} from '../data/companyProfileData';
import {
  syncOpportunitiesFromBackend,
  clearOpportunitiesCache,
} from '../data/opportunitiesData';
import {
  syncApplicationsFromBackend,
  clearApplicationsCache,
} from '../data/applicationsData';

interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setAuthSession: (token: string, user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const setAuthSession = useCallback((token: string, userData: User) => {
    tokenStore.set(token);
    setAccessToken(token);
    setUser(userData);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await api.get<{ user: User }>('/auth/me');
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        if (res.data.user.role === 'STUDENT') {
          syncStudentProfileFromAuthUser(res.data.user);
        } else if (res.data.user.role === 'COMPANY') {
          syncCompanyProfileFromAuthUser(res.data.user);
        } else if (res.data.user.role === 'ACADEMICIAN') {
          syncFacultyProfileFromBackend();
        } else if (res.data.user.role === 'COLLEGE_ADMIN') {
          syncAdminProfileFromBackend();
        }
        syncOpportunitiesFromBackend(res.data.user.role);
        syncCollaborationsFromBackend();
        if (res.data.user.role !== 'ACADEMICIAN') {
          syncApplicationsFromBackend(res.data.user.role);
        }
      } else {
        tokenStore.clear();
        setAccessToken(null);
        setUser(null);
      }
    } catch {
      tokenStore.clear();
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  // Silent session restoration on initial application mount
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const refreshRes = await fetch('/api/v1/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
        });

        if (refreshRes.ok) {
          const json = await refreshRes.json();
          if (json.success && json.data?.accessToken) {
            tokenStore.set(json.data.accessToken);
            if (isMounted) setAccessToken(json.data.accessToken);

            // Fetch user profile with the restored token
            const meRes = await fetch('/api/v1/auth/me', {
              headers: { Authorization: `Bearer ${json.data.accessToken}` },
              credentials: 'include',
            });

            if (meRes.ok) {
              const meJson = await meRes.json();
              if (meJson.success && meJson.data?.user && isMounted) {
                setUser(meJson.data.user);
                if (meJson.data.user.role === 'STUDENT') {
                  syncStudentProfileFromAuthUser(meJson.data.user);
                } else if (meJson.data.user.role === 'COMPANY') {
                  syncCompanyProfileFromAuthUser(meJson.data.user);
                } else if (meJson.data.user.role === 'ACADEMICIAN') {
                  syncFacultyProfileFromBackend();
                } else if (meJson.data.user.role === 'COLLEGE_ADMIN') {
                  syncAdminProfileFromBackend();
                }
                syncOpportunitiesFromBackend(meJson.data.user.role);
                syncCollaborationsFromBackend();
                if (meJson.data.user.role !== 'ACADEMICIAN') {
                  syncApplicationsFromBackend(meJson.data.user.role);
                }
              }
            }
          }
        }
      } catch (err) {
        console.warn('[SkillBridge Auth] Session restoration check completed without active session.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
    setIsLoading(true);
    try {
      const res = await api.post<{ accessToken: string; user: User }>('/auth/login', {
        email,
        password,
      });

      if (res.success && res.data) {
        setAuthSession(res.data.accessToken, res.data.user);
        if (res.data.user.role === 'ACADEMICIAN') {
          saveFacultyProfile({
            fullName: res.data.user.academicianProfile?.fullName || res.data.user.fullName || 'Dr. Aris Thorne',
            email: res.data.user.email,
            employeeCode: res.data.user.academicianProfile?.employeeId || 'FAC-2026-ENG',
            title: res.data.user.academicianProfile?.designation || 'Assistant Professor',
          });
          syncFacultyProfileFromBackend();
        }
        if (res.data.user.role === 'COLLEGE_ADMIN') {
          syncAdminProfileFromBackend();
        }
        if (res.data.user.role === 'STUDENT') {
          clearCompanyProfileCache();
          syncStudentProfileFromAuthUser(res.data.user);
        } else if (res.data.user.role === 'COMPANY') {
          clearStudentProfileCache();
          syncCompanyProfileFromAuthUser(res.data.user);
        } else {
          clearStudentProfileCache();
          clearCompanyProfileCache();
        }
        syncOpportunitiesFromBackend(res.data.user.role);
        syncCollaborationsFromBackend();
        if (res.data.user.role !== 'ACADEMICIAN') {
          syncApplicationsFromBackend(res.data.user.role);
        }
        setIsLoading(false);
        return { success: true, user: res.data.user };
      } else {
        setIsLoading(false);
        return {
          success: false,
          error: res.error?.message || 'Invalid email or password. Please verify your credentials.',
        };
      }
    } catch (err: any) {
      setIsLoading(false);
      return {
        success: false,
        error: err?.message || 'Unable to reach authentication server. Please ensure the backend API is running.',
      };
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/auth/logout');
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      tokenStore.clear();
      clearStudentProfileCache();
      clearCompanyProfileCache();
      clearOpportunitiesCache();
      clearApplicationsCache();
      setAccessToken(null);
      setUser(null);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        isAuthenticated: !!user && !!accessToken,
        login,
        logout,
        refreshProfile,
        setAuthSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

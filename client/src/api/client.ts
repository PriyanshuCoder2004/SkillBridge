import { ApiResponse } from '../types/auth';

/**
 * In-memory Access Token Store.
 * Per SkillBridge Security Architecture:
 * Short-lived Access Tokens are stored exclusively in ephemeral memory, never in localStorage or sessionStorage.
 * (Note: while ephemeral memory eliminates persisted credential leaks, in-memory tokens are still accessible to running JS execution).
 */
let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;

export const tokenStore = {
  get: () => inMemoryAccessToken,
  set: (token: string | null) => {
    inMemoryAccessToken = token;
  },
  clear: () => {
    inMemoryAccessToken = null;
  },
};

const API_BASE = '/api/v1';

export async function request<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = endpoint.startsWith('http')
    ? endpoint
    : endpoint.startsWith('/api/v1')
    ? endpoint
    : `${API_BASE}${endpoint}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = tokenStore.get();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
    credentials: 'include', // Includes HttpOnly refresh token cookie on /api/v1/auth
  };

  try {
    let res = await fetch(url, fetchOptions);

    // If 401 and not already attempting a refresh or login endpoint, attempt silent token refresh
    if (res.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
      const newToken = await silentRefresh();
      if (newToken) {
        // Retry original request with newly issued access token
        headers.set('Authorization', `Bearer ${newToken}`);
        res = await fetch(url, { ...fetchOptions, headers });
      }
    }

    const data = await res.json().catch(() => ({
      success: false,
      error: { code: 'PARSE_ERROR', message: 'Invalid response from server' },
    }));

    return data;
  } catch (err: any) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: err?.message || 'Network connection failure or server unreachable.',
      },
    };
  }
}

async function silentRefresh(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!res.ok) {
        tokenStore.clear();
        return null;
      }

      const json = await res.json();
      if (json.success && json.data?.accessToken) {
        tokenStore.set(json.data.accessToken);
        return json.data.accessToken;
      }
      tokenStore.clear();
      return null;
    } catch {
      tokenStore.clear();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const api = {
  get: <T = any>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T = any>(endpoint: string, body?: any) =>
    request<T>(endpoint, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T = any>(endpoint: string, body?: any) =>
    request<T>(endpoint, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  patch: <T = any>(endpoint: string, body?: any) =>
    request<T>(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T = any>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};

export const apiClient = api;

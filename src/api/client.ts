import type { Device, Preferences, Profile } from './types';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { code?: string; message?: string };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (init?.headers) Object.assign(headers, init.headers);
  const response = await fetch(path, { ...init, headers });
  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = (await response.json()) as ApiEnvelope<T>;
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message = payload?.error?.message ?? ('请求失败：HTTP ' + response.status);
    throw new ApiError(response.status, message);
  }
  return (payload?.data ?? (payload as unknown as T)) as T;
}

/** GET /api/me/preferences */
export function fetchPreferences(): Promise<Preferences> {
  return request<Preferences>('/api/me/preferences');
}

/** PUT /api/me/preferences — the whole preference document is replaced. */
export function savePreferences(preferences: Preferences): Promise<Preferences> {
  return request<Preferences>('/api/me/preferences', {
    method: 'PUT',
    body: JSON.stringify(preferences),
  });
}

/** GET /api/me/profile */
export function fetchProfile(): Promise<Profile> {
  return request<Profile>('/api/me/profile');
}

/** PUT /api/me/profile — display name and job title are the only writable fields. */
export function saveProfile(profile: Pick<Profile, 'displayName' | 'jobTitle'>): Promise<Profile> {
  return request<Profile>('/api/me/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

/** GET /api/me/sessions */
export function fetchDevices(): Promise<Device[]> {
  return request<Device[]>('/api/me/sessions');
}

/** POST /api/me/sessions/logout-others */
export function revokeOtherDevices(): Promise<{ revoked: number }> {
  return request<{ revoked: number }>('/api/me/sessions/logout-others', { method: 'POST' });
}

/** POST /api/me/password */
export function changePassword(body: { oldPassword: string; newPassword: string }): Promise<{ changedAt: string }> {
  return request<{ changedAt: string }>('/api/me/password', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

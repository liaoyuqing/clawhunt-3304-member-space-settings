import { http, HttpResponse } from 'msw';
import type { Device, Preferences, Profile } from '../api/types';
import {
  applyRequiredChannels,
  DEFAULT_DEVICES,
  DEFAULT_PREFERENCES,
  DEFAULT_PROFILE,
} from './data';

let preferences: Preferences = structuredClone(DEFAULT_PREFERENCES);
let profile: Profile = structuredClone(DEFAULT_PROFILE);
let devices: Device[] = structuredClone(DEFAULT_DEVICES);

export function resetMockState(): void {
  preferences = structuredClone(DEFAULT_PREFERENCES);
  profile = structuredClone(DEFAULT_PROFILE);
  devices = structuredClone(DEFAULT_DEVICES);
}

const ok = <T>(data: T) => HttpResponse.json({ success: true, data });
const fail = (status: number, code: string, message: string) =>
  HttpResponse.json({ success: false, error: { code, message } }, { status });

export const handlers = [
  http.get('*/api/me/preferences', () => ok(preferences)),

  http.put('*/api/me/preferences', async ({ request }) => {
    const body = (await request.json()) as Preferences;
    if (!body || typeof body !== 'object') return fail(400, 'INVALID_BODY', '偏好内容不合法');
    preferences = applyRequiredChannels({ ...preferences, ...body });
    return ok(preferences);
  }),

  http.get('*/api/me/profile', () => ok(profile)),

  http.put('*/api/me/profile', async ({ request }) => {
    const body = (await request.json()) as Pick<Profile, 'displayName' | 'jobTitle'>;
    if (!body || !body.displayName || !body.displayName.trim()) {
      return fail(400, 'DISPLAY_NAME_REQUIRED', '显示名不能为空');
    }
    profile = { ...profile, displayName: body.displayName, jobTitle: body.jobTitle };
    return ok(profile);
  }),

  http.get('*/api/me/sessions', () => ok(devices)),

  http.post('*/api/me/sessions/logout-others', () => {
    const revoked = devices.filter((device) => !device.current).length;
    devices = devices.filter((device) => device.current);
    return ok({ revoked });
  }),

  http.post('*/api/me/password', () => ok({ changedAt: new Date().toISOString() })),
];

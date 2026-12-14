import type { Channel, Device, NotificationMatrix, Preferences, Profile } from '../api/types';

export interface NotificationCategory {
  key: string;
  titleKey: string;
  /** Channels the system always delivers on; the UI renders them checked and disabled. */
  locked: Channel[];
}

export const NOTIFICATION_CATEGORIES: NotificationCategory[] = [
  { key: 'opportunity', titleKey: 'notif.cat.opportunity', locked: [] },
  { key: 'member', titleKey: 'notif.cat.member', locked: [] },
  { key: 'system', titleKey: 'notif.cat.system', locked: ['inApp'] },
  { key: 'digest', titleKey: 'notif.cat.digest', locked: [] },
];

export const WORKSPACES = [
  { value: 'ws-hq', label: '总部空间 · 上海' },
  { value: 'ws-park', label: '园区会员中心 · 苏州' },
  { value: 'ws-lounge', label: '商务会客厅 · 杭州' },
];

export const DEFAULT_PREFERENCES: Preferences = {
  language: 'zh-CN',
  theme: 'light',
  defaultWorkspaceId: 'ws-hq',
  timeFormat: '24h',
  tableDensity: 'default',
  notifications: {
    opportunity: { inApp: true, email: true, sms: false },
    member: { inApp: true, email: false, sms: false },
    system: { inApp: true, email: true, sms: false },
    digest: { inApp: false, email: true, sms: false },
  },
};

export const DEFAULT_PROFILE: Profile = {
  id: 'u-demo-001',
  displayName: '林可',
  jobTitle: '产业资源经理',
  phoneMasked: '138****2046',
  emailMasked: 'l****@member-space.example',
};

export const DEFAULT_DEVICES: Device[] = [
  { id: 'sess-current', name: 'Chrome · Windows', location: '上海', lastActive: '刚刚', current: true },
  { id: 'sess-iphone', name: 'Safari · iPhone', location: '上海', lastActive: '2 小时前', current: false },
  { id: 'sess-edge', name: 'Edge · Windows', location: '杭州', lastActive: '昨天 18:42', current: false },
];

/**
 * Enforce server-side locks: a mandatory channel is always enabled, whatever the
 * stored document says (the backend would reject or clamp it).
 */
export function applyRequiredChannels(preferences: Preferences): Preferences {
  const notifications: NotificationMatrix = { ...preferences.notifications };
  for (const category of NOTIFICATION_CATEGORIES) {
    if (category.locked.length === 0) continue;
    const current = notifications[category.key] ?? { inApp: false, email: false, sms: false };
    const next = { ...current };
    for (const channel of category.locked) next[channel] = true;
    notifications[category.key] = next;
  }
  return { ...preferences, notifications };
}

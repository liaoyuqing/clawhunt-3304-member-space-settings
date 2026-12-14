export type Language = 'zh-CN' | 'en-US';
export type ThemeMode = 'light' | 'dark' | 'system';
export type TimeFormat = '12h' | '24h';
export type TableDensity = 'compact' | 'default' | 'loose';
export type Channel = 'inApp' | 'email' | 'sms';

export type NotificationMatrix = Record<string, Record<Channel, boolean>>;

export interface Preferences {
  language: Language;
  theme: ThemeMode;
  defaultWorkspaceId: string;
  timeFormat: TimeFormat;
  tableDensity: TableDensity;
  notifications: NotificationMatrix;
}

export interface Profile {
  id: string;
  displayName: string;
  jobTitle: string;
  phoneMasked: string;
  emailMasked: string;
}

export interface Device {
  id: string;
  name: string;
  location: string;
  lastActive: string;
  current: boolean;
}

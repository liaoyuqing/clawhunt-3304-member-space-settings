import { registerSettingsSection } from './registry';
import ProfileSection from './sections/ProfileSection';
import PreferencesSection from './sections/PreferencesSection';
import NotificationsSection from './sections/NotificationsSection';
import ShortcutsSection from './sections/ShortcutsSection';
import SecuritySection from './sections/SecuritySection';

/**
 * Idempotent: registerSettingsSection overwrites by key, so calling this at
 * bootstrap, in tests or after a registry reset always yields the same five
 * built-in sections.
 */
export function registerBuiltinSections(): void {
  registerSettingsSection({
    key: 'profile',
    titleKey: 'settings.profile',
    path: '/settings/profile',
    permissions: ['settings:read'],
    order: 10,
    component: ProfileSection,
  });
  registerSettingsSection({
    key: 'preferences',
    titleKey: 'settings.preferences',
    path: '/settings/preferences',
    permissions: ['settings:read'],
    order: 20,
    component: PreferencesSection,
  });
  registerSettingsSection({
    key: 'notifications',
    titleKey: 'settings.notifications',
    path: '/settings/notifications',
    permissions: ['settings:read'],
    order: 30,
    component: NotificationsSection,
  });
  registerSettingsSection({
    key: 'shortcuts',
    titleKey: 'settings.shortcuts',
    path: '/settings/shortcuts',
    permissions: ['settings:read'],
    order: 40,
    component: ShortcutsSection,
  });
  registerSettingsSection({
    key: 'security',
    titleKey: 'settings.security',
    path: '/settings/security',
    permissions: ['settings:security:read'],
    order: 50,
    component: SecuritySection,
  });
}

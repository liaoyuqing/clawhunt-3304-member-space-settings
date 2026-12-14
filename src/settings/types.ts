import type { ComponentType } from 'react';

export interface SettingsSection {
  /** Stable identifier, also used as the route segment under /settings. */
  key: string;
  /** i18n key resolved through src/i18n.ts. */
  titleKey: string;
  /** Route path, must start with /settings/. */
  path: string;
  /** Permission codes required to see the section; omitted means visible to every signed-in user. */
  permissions?: string[];
  /** Ascending order in the left navigation, defaults to 100. */
  order?: number;
  component: ComponentType;
}

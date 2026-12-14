import { useSyncExternalStore } from 'react';
import type { SettingsSection } from './types';

const registry = new Map<string, SettingsSection>();
const listeners = new Set<() => void>();

let version = 0;
let snapshot: SettingsSection[] = [];
let snapshotVersion = -1;

function sortSections(sections: SettingsSection[]): SettingsSection[] {
  return [...sections].sort(
    (left, right) => (left.order ?? 100) - (right.order ?? 100) || left.key.localeCompare(right.key),
  );
}

function rebuild(): void {
  version += 1;
  snapshot = sortSections([...registry.values()]);
  snapshotVersion = version;
}

function emit(): void {
  listeners.forEach((listener) => listener());
}

/**
 * Register a settings section. Business modules call this once at bootstrap; the
 * returned function removes the section again (useful for hot reload and tests).
 */
export function registerSettingsSection(section: SettingsSection): () => void {
  if (!section.key) throw new Error('registerSettingsSection: key is required');
  if (!section.titleKey) throw new Error('registerSettingsSection: titleKey is required for ' + section.key);
  if (!section.path.startsWith('/settings/')) {
    throw new Error('registerSettingsSection: path must start with /settings/ (got "' + section.path + '")');
  }
  if (!section.component) throw new Error('registerSettingsSection: component is required for ' + section.key);

  const registered: SettingsSection = { ...section, order: section.order ?? 100 };
  registry.set(registered.key, registered);
  rebuild();
  emit();

  return () => {
    if (registry.get(registered.key) === registered) {
      registry.delete(registered.key);
      rebuild();
      emit();
    }
  };
}

export function getSettingsSections(): SettingsSection[] {
  if (snapshotVersion !== version) rebuild();
  return snapshot;
}

export function getSettingsSection(key: string): SettingsSection | undefined {
  return registry.get(key);
}

export function hasPermissions(section: SettingsSection, granted: readonly string[]): boolean {
  if (!section.permissions || section.permissions.length === 0) return true;
  return section.permissions.every((permission) => granted.includes(permission));
}

export function filterByPermissions(
  sections: readonly SettingsSection[],
  granted: readonly string[],
): SettingsSection[] {
  return sections.filter((section) => hasPermissions(section, granted));
}

export function resetSettingsRegistry(): void {
  registry.clear();
  rebuild();
  emit();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSettingsSections(): SettingsSection[] {
  return useSyncExternalStore(subscribe, getSettingsSections, getSettingsSections);
}

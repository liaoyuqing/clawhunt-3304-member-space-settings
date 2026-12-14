import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Channel, Preferences } from '../api/types';
import { fetchPreferences, savePreferences } from '../api/client';
import { applyRequiredChannels } from '../mocks/data';
import { useTranslate } from '../i18n';

function normalize(preferences: Preferences): Preferences {
  return applyRequiredChannels(preferences);
}

export interface PreferencesStore {
  draft: Preferences | null;
  saved: Preferences | null;
  loading: boolean;
  saving: boolean;
  dirty: boolean;
  error: string | null;
  notice: string | null;
  update: (patch: Partial<Preferences>) => void;
  updateNotification: (category: string, channel: Channel, value: boolean) => void;
  revert: () => void;
  save: () => Promise<boolean>;
  clearMessages: () => void;
}

/**
 * Preference store shared by /settings/preferences and /settings/notifications.
 *
 * Optimistic update: the draft changes immediately; when PUT /api/me/preferences
 * fails the draft is rolled back to the last server-confirmed document and an
 * error message is exposed for the section to render.
 */
export function usePreferences(): PreferencesStore {
  const t = useTranslate();
  const [saved, setSaved] = useState<Preferences | null>(null);
  const [draft, setDraft] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchPreferences()
      .then((preferences) => {
        if (cancelled) return;
        const normalized = normalize(preferences);
        setSaved(normalized);
        setDraft(normalized);
        setError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setError(t('prefs.loadFailed'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const dirty = useMemo(() => {
    if (!saved || !draft) return false;
    return JSON.stringify(saved) !== JSON.stringify(draft);
  }, [saved, draft]);

  const update = useCallback((patch: Partial<Preferences>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    setNotice(null);
  }, []);

  const updateNotification = useCallback((category: string, channel: Channel, value: boolean) => {
    setDraft((current) => {
      if (!current) return current;
      const row = current.notifications[category] ?? { inApp: false, email: false, sms: false };
      return {
        ...current,
        notifications: { ...current.notifications, [category]: { ...row, [channel]: value } },
      };
    });
    setNotice(null);
  }, []);

  const revert = useCallback(() => {
    setDraft(saved);
    setError(null);
    setNotice(t('prefs.resetDone'));
  }, [saved, t]);

  const save = useCallback(async (): Promise<boolean> => {
    if (!draft || !saved) return false;
    const previous = saved;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const stored = normalize(await savePreferences(draft));
      setSaved(stored);
      setDraft(stored);
      setNotice(t('prefs.saved'));
      return true;
    } catch {
      // Roll back to the last confirmed document so the form never keeps values
      // the server rejected.
      setDraft(previous);
      setError(t('prefs.saveFailed'));
      return false;
    } finally {
      setSaving(false);
    }
  }, [draft, saved, t]);

  const clearMessages = useCallback(() => {
    setError(null);
    setNotice(null);
  }, []);

  return {
    draft,
    saved,
    loading,
    saving,
    dirty,
    error,
    notice,
    update,
    updateNotification,
    revert,
    save,
    clearMessages,
  };
}

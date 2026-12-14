import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Input } from 'tdesign-react';
import type { Profile } from '../../api/types';
import { fetchProfile, saveProfile } from '../../api/client';
import { useUnsavedChanges } from '../guard';
import { useTranslate } from '../../i18n';

type Message = { theme: 'success' | 'error'; text: string } | null;

export default function ProfileSection() {
  const t = useTranslate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [avatarName, setAvatarName] = useState<string | null>(null);
  const avatarInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProfile()
      .then((data) => {
        if (cancelled) return;
        setProfile(data);
        setDisplayName(data.displayName);
        setJobTitle(data.jobTitle);
      })
      .catch(() => {
        if (!cancelled) setMessage({ theme: 'error', text: t('profile.saveFailed') });
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const dirty = profile !== null && (displayName !== profile.displayName || jobTitle !== profile.jobTitle);
  useUnsavedChanges(dirty);

  async function handleSave() {
    if (!displayName.trim()) {
      setMessage({ theme: 'error', text: t('profile.displayNameRequired') });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const updated = await saveProfile({ displayName, jobTitle });
      setProfile(updated);
      setDisplayName(updated.displayName);
      setJobTitle(updated.jobTitle);
      setMessage({ theme: 'success', text: t('profile.saved') });
    } catch {
      setMessage({ theme: 'error', text: t('profile.saveFailed') });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card">
      <h2>{t('profile.basic')}</h2>
      <p className="hint">{t('profile.readonlyNote')}</p>

      <div className="avatar-row">
        <div className="avatar" aria-hidden="true">林</div>
        <div>
          <Button variant="outline" onClick={() => avatarInput.current?.click()}>
            {t('action.changeAvatar')}
          </Button>
          <div className="avatar__hint">
            {avatarName ? avatarName + ' · ' : ''}
            {t('profile.avatarHint')}
          </div>
          <input
            ref={avatarInput}
            type="file"
            accept="image/png,image/jpeg"
            hidden
            data-testid="avatar-input"
            onChange={(event) => setAvatarName(event.target.files?.[0]?.name ?? null)}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('profile.displayName')}</span>
        <div className="field__control">
          <Input
            name="displayName"
            value={displayName}
            maxlength={32}
            onChange={(value) => setDisplayName(String(value))}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('profile.jobTitle')}</span>
        <div className="field__control">
          <Input
            name="jobTitle"
            value={jobTitle}
            maxlength={32}
            onChange={(value) => setJobTitle(String(value))}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('profile.phone')}</span>
        <div className="field__control">
          <Input value={profile?.phoneMasked ?? ''} readonly />
          <div className="field__note">{t('profile.readonlyNote')}</div>
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('profile.email')}</span>
        <div className="field__control">
          <Input value={profile?.emailMasked ?? ''} readonly />
          <div className="field__note">{t('profile.readonlyNote')}</div>
        </div>
      </div>

      <div className="form-actions">
        <Button theme="primary" loading={saving} disabled={!dirty} onClick={handleSave}>
          {saving ? t('action.saving') : t('action.save')}
        </Button>
      </div>

      {message ? (
        <div className="alert" data-testid="profile-message">
          <Alert theme={message.theme} message={message.text} />
        </div>
      ) : null}
    </section>
  );
}

import { Alert, Button, Radio, Select } from 'tdesign-react';
import type { Language, TableDensity, ThemeMode, TimeFormat } from '../../api/types';
import { WORKSPACES } from '../../mocks/data';
import { usePreferences } from '../../hooks/usePreferences';
import { useUnsavedChanges } from '../guard';
import { setLanguage, useTranslate } from '../../i18n';

export default function PreferencesSection() {
  const t = useTranslate();
  const store = usePreferences();
  const { draft } = store;

  useUnsavedChanges(store.dirty);

  if (store.loading) {
    return <div className="card">{t('prefs.loading')}</div>;
  }

  if (!draft) {
    return (
      <div className="card" data-testid="prefs-error">
        <Alert theme="error" message={store.error ?? t('prefs.loadFailed')} />
      </div>
    );
  }

  async function handleSave() {
    if (!draft) return;
    const nextLanguage = draft.language;
    const succeeded = await store.save();
    if (succeeded) setLanguage(nextLanguage);
  }

  return (
    <section className="card">
      <p className="hint">{t('prefs.hint')}</p>

      <div className="field">
        <span className="field__label">{t('prefs.language')}</span>
        <div className="field__control">
          <Select
            value={draft.language}
            options={[
              { label: t('prefs.language.zh'), value: 'zh-CN' },
              { label: t('prefs.language.en'), value: 'en-US' },
            ]}
            onChange={(value) => store.update({ language: String(value) as Language })}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('prefs.theme')}</span>
        <div className="field__control">
          <Radio.Group
            value={draft.theme}
            onChange={(value) => store.update({ theme: String(value) as ThemeMode })}
            options={[
              { label: t('prefs.theme.light'), value: 'light' },
              { label: t('prefs.theme.dark'), value: 'dark' },
              { label: t('prefs.theme.system'), value: 'system' },
            ]}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('prefs.workspace')}</span>
        <div className="field__control">
          <Select
            value={draft.defaultWorkspaceId}
            options={WORKSPACES}
            onChange={(value) => store.update({ defaultWorkspaceId: String(value) })}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('prefs.timeFormat')}</span>
        <div className="field__control">
          <Radio.Group
            value={draft.timeFormat}
            onChange={(value) => store.update({ timeFormat: String(value) as TimeFormat })}
            options={[
              { label: t('prefs.time12'), value: '12h' },
              { label: t('prefs.time24'), value: '24h' },
            ]}
          />
        </div>
      </div>

      <div className="field">
        <span className="field__label">{t('prefs.tableDensity')}</span>
        <div className="field__control">
          <Radio.Group
            value={draft.tableDensity}
            onChange={(value) => store.update({ tableDensity: String(value) as TableDensity })}
            options={[
              { label: t('prefs.density.compact'), value: 'compact' },
              { label: t('prefs.density.default'), value: 'default' },
              { label: t('prefs.density.loose'), value: 'loose' },
            ]}
          />
        </div>
      </div>

      <div className="form-actions">
        <Button tag="button" theme="primary" disabled={!store.dirty || store.saving} loading={store.saving} onClick={handleSave}>
          {store.saving ? t('action.saving') : t('action.save')}
        </Button>
        <Button tag="button" variant="outline" disabled={!store.dirty} onClick={store.revert}>
          {t('action.reset')}
        </Button>
      </div>

      <div className="alert" data-testid="prefs-feedback">
        {store.error ? <Alert theme="error" message={store.error} /> : null}
        {store.notice ? <Alert theme="success" message={store.notice} /> : null}
      </div>
    </section>
  );
}

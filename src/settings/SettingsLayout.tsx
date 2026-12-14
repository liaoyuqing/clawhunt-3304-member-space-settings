import { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Dialog } from 'tdesign-react';
import { filterByPermissions, useSettingsSections } from './registry';
import { UnsavedChangesProvider, useGuardState } from './guard';
import { useTranslate } from '../i18n';
import { CURRENT_PERMISSIONS } from '../session';

function SettingsShell() {
  const t = useTranslate();
  const navigate = useNavigate();
  const location = useLocation();
  const sections = useSettingsSections();
  const visibleSections = useMemo(() => filterByPermissions(sections, CURRENT_PERMISSIONS), [sections]);
  const { dirty, setDirty } = useGuardState();
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const activeKey = location.pathname.split('/')[2] ?? '';
  const activeSection = visibleSections.find((section) => section.key === activeKey);

  function handleNavigate(key: string) {
    if (key === activeKey) return;
    if (dirty) {
      setPendingKey(key);
      return;
    }
    navigate('/settings/' + key);
  }

  function confirmLeave() {
    const target = pendingKey;
    setPendingKey(null);
    setDirty(false);
    if (target) navigate('/settings/' + target);
  }

  return (
    <div className="settings-shell">
      <aside className="settings-nav">
        <div className="settings-nav__head">
          <div className="settings-nav__brand">
            <span className="settings-nav__logo">MS</span>
            <span>{t('app.name')}</span>
          </div>
          <div className="settings-nav__caption">{t('app.workbench')} · {t('settings.title')}</div>
        </div>
        <nav aria-label={t('settings.title')}>
          <div className="settings-nav__group">{t('settings.builtin')}</div>
          {visibleSections.map((section) => (
            <button
              key={section.key}
              type="button"
              className="nav-item"
              data-testid={'nav-' + section.key}
              aria-current={section.key === activeKey ? 'page' : undefined}
              onClick={() => handleNavigate(section.key)}
            >
              <span className="nav-item__dot" aria-hidden="true" />
              {t(section.titleKey)}
            </button>
          ))}
        </nav>
      </aside>
      <main className="settings-content">
        <header className="page-head">
          <h1>{activeSection ? t(activeSection.titleKey) : t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
        </header>
        <Outlet />
      </main>
      <Dialog
        visible={pendingKey !== null}
        header={t('guard.title')}
        body={t('guard.body')}
        confirmBtn={t('guard.leave')}
        cancelBtn={t('guard.stay')}
        onConfirm={confirmLeave}
        onCancel={() => setPendingKey(null)}
        onClose={() => setPendingKey(null)}
      />
    </div>
  );
}

export default function SettingsLayout() {
  return (
    <UnsavedChangesProvider>
      <SettingsShell />
    </UnsavedChangesProvider>
  );
}

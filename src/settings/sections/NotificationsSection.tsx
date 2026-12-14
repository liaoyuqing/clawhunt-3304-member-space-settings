import { Alert, Button, Switch } from 'tdesign-react';
import type { Channel } from '../../api/types';
import { NOTIFICATION_CATEGORIES } from '../../mocks/data';
import { usePreferences } from '../../hooks/usePreferences';
import { useUnsavedChanges } from '../guard';
import { useTranslate } from '../../i18n';

const CHANNELS: Array<{ key: Channel; titleKey: string }> = [
  { key: 'inApp', titleKey: 'notif.inApp' },
  { key: 'email', titleKey: 'notif.email' },
  { key: 'sms', titleKey: 'notif.sms' },
];

export default function NotificationsSection() {
  const t = useTranslate();
  const store = usePreferences();
  const { draft } = store;

  useUnsavedChanges(store.dirty);

  if (store.loading) {
    return <div className="card">{t('notif.loading')}</div>;
  }

  if (!draft) {
    return (
      <div className="card" data-testid="notif-error">
        <Alert theme="error" message={store.error ?? t('prefs.loadFailed')} />
      </div>
    );
  }

  return (
    <section className="card">
      <h2>{t('notif.title')}</h2>
      <p className="hint">{t('notif.hint')}</p>

      <table className="matrix">
        <thead>
          <tr>
            <th>{t('notif.category')}</th>
            {CHANNELS.map((channel) => (
              <th key={channel.key} className="center">
                {t(channel.titleKey)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NOTIFICATION_CATEGORIES.map((category) => {
            const row = draft.notifications[category.key] ?? { inApp: false, email: false, sms: false };
            return (
              <tr key={category.key} data-testid={'notif-row-' + category.key}>
                <td>{t(category.titleKey)}</td>
                {CHANNELS.map((channel) => {
                  const locked = category.locked.includes(channel.key);
                  return (
                    <td key={channel.key} className="center">
                      <span data-testid={'switch-' + category.key + '-' + channel.key}>
                        <Switch
                          value={row[channel.key]}
                          aria-checked={Boolean(row[channel.key])}
                          disabled={locked}
                          onChange={(value) => store.updateNotification(category.key, channel.key, Boolean(value))}
                        />
                      </span>
                      {locked ? <span className="lock-note">{t('notif.locked')}</span> : null}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="form-actions">
        <Button
          tag="button"
          theme="primary"
          disabled={!store.dirty || store.saving}
          loading={store.saving}
          onClick={() => void store.save()}
        >
          {store.saving ? t('action.saving') : t('action.save')}
        </Button>
        <Button tag="button" variant="outline" disabled={!store.dirty} onClick={store.revert}>
          {t('action.reset')}
        </Button>
      </div>

      <div className="alert" data-testid="notif-feedback">
        {store.error ? <Alert theme="error" message={store.error} /> : null}
        {store.notice ? <Alert theme="success" message={store.notice} /> : null}
      </div>
    </section>
  );
}

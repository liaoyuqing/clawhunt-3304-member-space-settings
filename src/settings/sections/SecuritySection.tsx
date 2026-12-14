import { useEffect, useState } from 'react';
import { Alert, Button, Input } from 'tdesign-react';
import type { Device } from '../../api/types';
import { changePassword, fetchDevices, revokeOtherDevices } from '../../api/client';
import { useUnsavedChanges } from '../guard';
import { useTranslate } from '../../i18n';

type Message = { theme: 'success' | 'error'; text: string } | null;

interface Touched {
  old: boolean;
  next: boolean;
  confirm: boolean;
}

export default function SecuritySection() {
  const t = useTranslate();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState<Touched>({ old: false, next: false, confirm: false });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [revoking, setRevoking] = useState(false);
  const [deviceMessage, setDeviceMessage] = useState<Message>(null);

  const hasUnsavedInput = oldPassword.length > 0 || newPassword.length > 0 || confirmPassword.length > 0;
  useUnsavedChanges(hasUnsavedInput);

  useEffect(() => {
    let cancelled = false;
    fetchDevices()
      .then((data) => {
        if (!cancelled) setDevices(data);
      })
      .catch(() => {
        if (!cancelled) setDeviceMessage({ theme: 'error', text: t('security.logoutFailed') });
      })
      .finally(() => {
        if (!cancelled) setDevicesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  const hasLetter = /[A-Za-z]/.test(newPassword);
  const hasDigit = /[0-9]/.test(newPassword);
  const longEnough = newPassword.length >= 10;
  const confirmMatches = confirmPassword.length > 0 && confirmPassword === newPassword;
  const differsFromOld = newPassword !== oldPassword;

  const showReasons = touched.old || touched.next || touched.confirm;
  const reasons: string[] = [];
  if (showReasons) {
    if (oldPassword.length === 0) reasons.push(t('security.reason.old'));
    if (newPassword.length > 0) {
      if (!longEnough) reasons.push(t('security.reason.length', { n: newPassword.length }));
      if (!hasLetter) reasons.push(t('security.reason.letter'));
      if (!hasDigit) reasons.push(t('security.reason.digit'));
      if (oldPassword.length > 0 && !differsFromOld) reasons.push(t('security.reason.same'));
    }
    if (confirmPassword.length > 0 && confirmPassword !== newPassword) reasons.push(t('security.reason.confirm'));
  }

  const canSubmit =
    oldPassword.length > 0 && longEnough && hasLetter && hasDigit && confirmMatches && differsFromOld && !submitting;

  async function handleSubmit() {
    if (!canSubmit) return;
    setSubmitting(true);
    setMessage(null);
    try {
      await changePassword({ oldPassword, newPassword });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTouched({ old: false, next: false, confirm: false });
      setMessage({ theme: 'success', text: t('security.changed') });
    } catch {
      setMessage({ theme: 'error', text: t('security.changeFailed') });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRevokeOthers() {
    setRevoking(true);
    setDeviceMessage(null);
    try {
      const result = await revokeOtherDevices();
      const updated = await fetchDevices();
      setDevices(updated);
      setDeviceMessage({ theme: 'success', text: t('security.loggedOut', { n: result.revoked }) });
    } catch {
      setDeviceMessage({ theme: 'error', text: t('security.logoutFailed') });
    } finally {
      setRevoking(false);
    }
  }

  const otherDevices = devices.filter((device) => !device.current);

  return (
    <>
      <section className="card">
        <h2>{t('security.password')}</h2>
        <p className="hint">{t('security.passwordHint')}</p>

        <div className="field">
          <span className="field__label">{t('security.old')}</span>
          <div className="field__control">
            <Input
              type="password"
              value={oldPassword}
              placeholder="请输入当前密码"
              onChange={(value) => {
                setOldPassword(String(value));
                setTouched((current) => ({ ...current, old: true }));
              }}
            />
          </div>
        </div>

        <div className="field">
          <span className="field__label">{t('security.new')}</span>
          <div className="field__control">
            <Input
              type="password"
              value={newPassword}
              placeholder="请输入新密码"
              onChange={(value) => {
                setNewPassword(String(value));
                setTouched((current) => ({ ...current, next: true }));
              }}
            />
            <div className="field__note">{t('security.rule')}</div>
          </div>
        </div>

        <div className="field">
          <span className="field__label">{t('security.confirm')}</span>
          <div className="field__control">
            <Input
              type="password"
              value={confirmPassword}
              placeholder="请再次输入新密码"
              onChange={(value) => {
                setConfirmPassword(String(value));
                setTouched((current) => ({ ...current, confirm: true }));
              }}
            />
          </div>
        </div>

        <ul className="reasons" data-testid="pwd-reasons">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>

        <div className="form-actions">
          <Button tag="button" theme="primary" disabled={!canSubmit} loading={submitting} onClick={handleSubmit}>
            {t('action.update')}
          </Button>
        </div>

        {message ? (
          <div className="alert" data-testid="pwd-message">
            <Alert theme={message.theme} message={message.text} />
          </div>
        ) : null}
      </section>

      <section className="card">
        <h2>{t('security.devices')}</h2>
        <p className="hint">{t('security.devicesHint')}</p>

        {devicesLoading ? <p className="subtle">…</p> : null}

        {devices.map((device) => (
          <div className="device" key={device.id} data-testid={'device-' + device.id}>
            <div>
              <div className="device__name">
                {device.name}
                {device.current ? <span className="tag-current">{t('security.current')}</span> : null}
              </div>
              <div className="device__meta">
                {device.location} · {device.lastActive}
              </div>
            </div>
            {device.current ? <span className="subtle">{t('security.current')}</span> : null}
          </div>
        ))}

        {otherDevices.length === 0 && !devicesLoading ? (
          <p className="subtle" data-testid="no-other-devices">{t('security.noOthers')}</p>
        ) : null}

        <div className="form-actions">
          <Button tag="button" variant="outline" disabled={otherDevices.length === 0} loading={revoking} onClick={handleRevokeOthers}>
            {t('security.logoutOthers')}
          </Button>
        </div>

        {deviceMessage ? (
          <div className="alert" data-testid="device-message">
            <Alert theme={deviceMessage.theme} message={deviceMessage.text} />
          </div>
        ) : null}
      </section>
    </>
  );
}

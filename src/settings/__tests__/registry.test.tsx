import { describe, expect, it } from 'vitest';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { registerSettingsSection } from '../registry';
import { renderSettings } from '../../test/render';

function BillingStub() {
  return <div>计费与发票（业务模块注册的分区）</div>;
}

function AuditStub() {
  return <div>审计日志</div>;
}

describe('settings section registry', () => {
  it('shows a section registered at runtime in the left navigation, ordered by order', async () => {
    const user = userEvent.setup();
    renderSettings('profile');

    expect(await screen.findByTestId('nav-profile')).toBeInTheDocument();
    expect(screen.queryByTestId('nav-billing')).toBeNull();

    act(() => {
      registerSettingsSection({
        key: 'billing',
        titleKey: 'settings.billing',
        path: '/settings/billing',
        order: 25,
        component: BillingStub,
      });
    });

    const billingNav = await screen.findByTestId('nav-billing');
    expect(billingNav).toBeInTheDocument();

    const navIds = screen.getAllByTestId(/^nav-/).map((node) => node.getAttribute('data-testid'));
    expect(navIds).toEqual([
      'nav-profile',
      'nav-preferences',
      'nav-billing',
      'nav-notifications',
      'nav-shortcuts',
      'nav-security',
    ]);

    await user.click(billingNav);
    expect(await screen.findByText('计费与发票（业务模块注册的分区）')).toBeInTheDocument();
    expect(screen.getByTestId('nav-billing')).toHaveAttribute('aria-current', 'page');
  });

  it('hides a section whose permissions are not granted', async () => {
    act(() => {
      registerSettingsSection({
        key: 'audit',
        titleKey: 'settings.audit',
        path: '/settings/audit',
        permissions: ['settings:audit:read'],
        order: 60,
        component: AuditStub,
      });
    });

    renderSettings('profile');
    expect(await screen.findByTestId('nav-profile')).toBeInTheDocument();
    expect(screen.queryByTestId('nav-audit')).toBeNull();
  });

  it('rejects a section whose path is not under /settings/', () => {
    expect(() =>
      registerSettingsSection({
        key: 'broken',
        titleKey: 'settings.broken',
        path: '/broken',
        component: BillingStub,
      }),
    ).toThrowError(/path must start with \/settings\//);
  });
});

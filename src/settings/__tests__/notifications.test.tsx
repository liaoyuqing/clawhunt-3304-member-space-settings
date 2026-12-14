import { describe, expect, it } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderSettings } from '../../test/render';

describe('notification preferences matrix', () => {
  it('renders a channel x category matrix with system-required cells checked and disabled', async () => {
    renderSettings('notifications');

    const required = await screen.findByTestId('switch-system-inApp');
    const requiredSwitch = within(required).getByRole('switch');
    expect(requiredSwitch).toBeChecked();
    expect(requiredSwitch).toBeDisabled();

    const editable = screen.getByTestId('switch-opportunity-sms');
    const editableSwitch = within(editable).getByRole('switch');
    expect(editableSwitch).not.toBeChecked();
    expect(editableSwitch).toBeEnabled();
  });

  it('saves a changed cell and reports success', async () => {
    const user = userEvent.setup();
    renderSettings('notifications');

    const cell = await screen.findByTestId('switch-digest-inApp');
    await user.click(within(cell).getByRole('switch'));
    expect(within(cell).getByRole('switch')).toBeChecked();

    await user.click(screen.getByRole('button', { name: '保存修改' }));

    await waitFor(() => {
      expect(screen.getByTestId('notif-feedback')).toHaveTextContent('偏好已保存。');
    });
    expect(within(screen.getByTestId('switch-system-inApp')).getByRole('switch')).toBeChecked();
  });
});

import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server';
import { renderSettings } from '../../test/render';

describe('preferences save failure', () => {
  it('rolls the form back to the previous values and shows the reason', async () => {
    const user = userEvent.setup();
    server.use(
      http.put('*/api/me/preferences', () =>
        HttpResponse.json(
          { success: false, error: { code: 'PREF_SAVE_FAILED', message: '保存失败' } },
          { status: 500 },
        ),
      ),
    );

    renderSettings('preferences');

    const time24 = await screen.findByRole('radio', { name: '24 小时制' });
    expect(time24).toBeChecked();

    await user.click(screen.getByRole('radio', { name: '12 小时制' }));
    expect(screen.getByRole('radio', { name: '12 小时制' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: '保存修改' }));

    await waitFor(() => {
      expect(screen.getByTestId('prefs-feedback')).toHaveTextContent('保存失败，已回滚到修改前的值');
    });
    expect(screen.getByRole('radio', { name: '24 小时制' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '12 小时制' })).not.toBeChecked();
  });

  it('keeps the new value and confirms when the save succeeds', async () => {
    const user = userEvent.setup();
    renderSettings('preferences');

    await screen.findByRole('radio', { name: '24 小时制' });
    await user.click(screen.getByRole('radio', { name: '12 小时制' }));
    await user.click(screen.getByRole('button', { name: '保存修改' }));

    await waitFor(() => {
      expect(screen.getByTestId('prefs-feedback')).toHaveTextContent('偏好已保存。');
    });
    expect(screen.getByRole('radio', { name: '12 小时制' })).toBeChecked();
  });
});

import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderSettings } from '../../test/render';

describe('unsaved changes guard', () => {
  it('asks for confirmation before switching sections and stays on cancel', async () => {
    const user = userEvent.setup();
    renderSettings('preferences');

    await screen.findByRole('radio', { name: '24 小时制' });
    await user.click(screen.getByRole('radio', { name: '12 小时制' }));

    await user.click(screen.getByTestId('nav-notifications'));

    const dialog = await screen.findByText('有未保存的修改');
    expect(dialog).toBeVisible();

    await user.click(screen.getByRole('button', { name: '留在此页' }));

    await waitFor(() => {
      expect(screen.getByText('有未保存的修改')).not.toBeVisible();
    });
    expect(screen.getByTestId('nav-preferences')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('radio', { name: '12 小时制' })).toBeChecked();
  });

  it('leaves the section after confirmation', async () => {
    const user = userEvent.setup();
    renderSettings('preferences');

    await screen.findByRole('radio', { name: '24 小时制' });
    await user.click(screen.getByRole('radio', { name: '12 小时制' }));
    await user.click(screen.getByTestId('nav-notifications'));

    const dialog = await screen.findByText('有未保存的修改');
    expect(dialog).toBeVisible();

    await user.click(screen.getByRole('button', { name: '离开' }));

    await waitFor(() => {
      expect(screen.getByTestId('nav-notifications')).toHaveAttribute('aria-current', 'page');
    });
    expect(await screen.findByText('通知矩阵')).toBeInTheDocument();
  });

  it('switches sections immediately when nothing is dirty', async () => {
    const user = userEvent.setup();
    renderSettings('preferences');
    await screen.findByRole('radio', { name: '24 小时制' });

    await user.click(screen.getByTestId('nav-shortcuts'));

    expect(await screen.findByText('命令快捷键')).toBeInTheDocument();
    const staleDialog = screen.queryByText('有未保存的修改');
    if (staleDialog) {
      expect(staleDialog).not.toBeVisible();
    }
  });
});

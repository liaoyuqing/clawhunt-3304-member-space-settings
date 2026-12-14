import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderSettings } from '../../test/render';

describe('security: new password validation', () => {
  it('disables submit and explains why for a 9-character password or a password without digits', async () => {
    const user = userEvent.setup();
    renderSettings('security');

    const submit = await screen.findByRole('button', { name: '更新密码' });
    expect(submit).toBeDisabled();

    await user.type(screen.getByPlaceholderText('请输入当前密码'), 'OldPassw0rd!');

    await user.type(screen.getByPlaceholderText('请输入新密码'), 'abc123456');
    expect(screen.getByTestId('pwd-reasons')).toHaveTextContent('至少 10 位');
    expect(submit).toBeDisabled();

    await user.clear(screen.getByPlaceholderText('请输入新密码'));
    await user.type(screen.getByPlaceholderText('请输入新密码'), 'abcdefghij');
    expect(screen.getByTestId('pwd-reasons')).toHaveTextContent('包含数字');
    expect(screen.getByTestId('pwd-reasons')).not.toHaveTextContent('至少 10 位');
    expect(submit).toBeDisabled();

    await user.type(screen.getByPlaceholderText('请再次输入新密码'), 'abcdefghij');
    expect(screen.getByTestId('pwd-reasons')).toHaveTextContent('包含数字');
    expect(submit).toBeDisabled();
  });

  it('enables submit once the password qualifies and both entries match', async () => {
    const user = userEvent.setup();
    renderSettings('security');

    const submit = await screen.findByRole('button', { name: '更新密码' });
    await user.type(screen.getByPlaceholderText('请输入当前密码'), 'OldPassw0rd!');
    await user.type(screen.getByPlaceholderText('请输入新密码'), 'abcdefgh12');
    await user.type(screen.getByPlaceholderText('请再次输入新密码'), 'abcdefgh12');

    expect(screen.getByTestId('pwd-reasons')).toBeEmptyDOMElement();
    expect(submit).toBeEnabled();

    await user.click(submit);
    await waitFor(() => {
      expect(screen.getByTestId('pwd-message')).toHaveTextContent('密码已更新。');
    });
  });

  it('lists the mismatch reason while the confirmation differs', async () => {
    const user = userEvent.setup();
    renderSettings('security');

    const submit = await screen.findByRole('button', { name: '更新密码' });
    await user.type(screen.getByPlaceholderText('请输入当前密码'), 'OldPassw0rd!');
    await user.type(screen.getByPlaceholderText('请输入新密码'), 'abcdefgh12');
    await user.type(screen.getByPlaceholderText('请再次输入新密码'), 'abcdefgh13');

    expect(screen.getByTestId('pwd-reasons')).toHaveTextContent('两次输入的新密码不一致');
    expect(submit).toBeDisabled();
  });
});

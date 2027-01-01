import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { DEMO_ACCOUNT, getAccount, signInDemo, signOut } from '@/lib/account';
import { axeViolations } from '@/test/axe';
import { CheckEmailPage, RESEND_SECONDS } from './CheckEmailPage';
import { CreateAccountPage } from './CreateAccountPage';
import { ForgotPasswordPage } from './ForgotPasswordPage';
import { LogInPage } from './LogInPage';
import { PasswordChangedPage } from './PasswordChangedPage';
import { ResetPasswordPage } from './ResetPasswordPage';
import { SignUpPage } from './SignUpPage';

function renderAt(path: string, state?: unknown) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Home</h1> },
      { path: '/hub', element: <h1>Hub</h1> },
      { path: '/settings', element: <h1>Settings</h1> },
      { path: '/settings/terms', element: <h1>Terms</h1> },
      { path: '/settings/privacy', element: <h1>Privacy</h1> },
      { path: '/account', element: <SignUpPage /> },
      { path: '/account/create', element: <CreateAccountPage /> },
      { path: '/account/log-in', element: <LogInPage /> },
      { path: '/account/forgot', element: <ForgotPasswordPage /> },
      { path: '/account/code', element: <CheckEmailPage /> },
      { path: '/account/reset', element: <ResetPasswordPage /> },
      { path: '/account/changed', element: <PasswordChangedPage /> },
    ],
    { initialEntries: [{ pathname: path, state }] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

const heading = (name: string) => screen.getByRole('heading', { level: 1, name });

beforeEach(() => {
  localStorage.clear();
  signOut();
});

describe('Sign up', () => {
  it('signs in the fictional demo user with one tap and goes back where it started', async () => {
    const user = userEvent.setup();
    renderAt('/account', { from: '/hub' });
    await user.click(screen.getByRole('button', { name: 'Try the demo account' }));
    expect(heading('Hub')).toBeInTheDocument();
    expect(getAccount()).toEqual(DEMO_ACCOUNT);
  });

  it('can be left for later', async () => {
    const user = userEvent.setup();
    renderAt('/account');
    expect(screen.getByText(/everything stays on this device/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Not now' }));
    expect(heading('Home')).toBeInTheDocument();
    expect(getAccount()).toBeNull();
  });

  it('offers no Google or Apple sign-in, which the demo cannot do', () => {
    renderAt('/account');
    expect(screen.queryByText(/Google|Apple/)).not.toBeInTheDocument();
  });

  it('goes to Settings when already signed in', () => {
    signInDemo();
    renderAt('/account');
    expect(heading('Settings')).toBeInTheDocument();
  });
});

describe('Create account', () => {
  it('explains every missing detail and moves focus to the first one', async () => {
    const user = userEvent.setup();
    renderAt('/account/create');
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    const name = screen.getByRole('textbox', { name: 'Name Surname' });
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription('Enter your name.');
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeInvalid();
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Enter a password. At least 8 characters. The demo checks it, then forgets it.',
    );
    expect(screen.getByRole('checkbox', { name: /I accept the terms/ })).toBeInvalid();
    expect(getAccount()).toBeNull();
  });

  it('creates the account with any details, keeping no password', async () => {
    const user = userEvent.setup();
    renderAt('/account/create', { from: '/hub' });
    await user.type(screen.getByRole('textbox', { name: 'Name Surname' }), 'Rosa Thornbury');
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'rosa@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret-garden');
    await user.click(screen.getByRole('checkbox', { name: /I accept the terms/ }));
    await user.click(screen.getByRole('button', { name: 'Sign Up' }));

    expect(heading('Hub')).toBeInTheDocument();
    expect(getAccount()).toMatchObject({ name: 'Rosa Thornbury', email: 'rosa@example.com' });
    expect(JSON.stringify(localStorage)).not.toContain('secret-garden');
  });

  it('links to the terms and the privacy policy', () => {
    renderAt('/account/create');
    expect(screen.getByRole('link', { name: 'terms' })).toHaveAttribute('href', '/settings/terms');
    expect(screen.getByRole('link', { name: 'privacy' })).toHaveAttribute(
      'href',
      '/settings/privacy',
    );
  });
});

describe('Log in', () => {
  it('asks for a password of at least 8 characters, then lets anyone in', async () => {
    const user = userEvent.setup();
    renderAt('/account/log-in');
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'basil.fenn@example.com');
    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(screen.getByLabelText('Password')).toHaveFocus();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Password'), ' enough');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(heading('Home')).toBeInTheDocument();
    expect(getAccount()?.name).toBe('Basil Fenn');
  });
});

describe('Forgot password', () => {
  it('walks through the code check to Password changed and back to Log in', async () => {
    const user = userEvent.setup();
    renderAt('/account/log-in');
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'ivy@example.com');
    await user.click(screen.getByRole('link', { name: 'Forgot password?' }));

    expect(heading('Forgot password?')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue('ivy@example.com');
    await user.click(screen.getByRole('button', { name: 'Send Code' }));

    expect(heading('Please check your email')).toBeInTheDocument();
    expect(screen.getByText('ivy@example.com')).toBeInTheDocument();
    expect(screen.getByText(/no email was sent/)).toHaveTextContent('Your code is 8246.');
    const code = screen.getByRole('textbox', { name: 'Enter the code' });
    await user.type(code, '1234');
    await user.click(screen.getByRole('button', { name: 'Verify' }));
    expect(code).toHaveFocus();
    expect(code).toHaveAccessibleDescription(/doesn’t match\. Use 8246/);

    await user.clear(code);
    await user.type(code, '82a46');
    expect(code).toHaveValue('8246');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(heading('Reset Password')).toBeInTheDocument();
    await user.type(screen.getByLabelText('New Password'), 'new-leaves');
    await user.type(screen.getByLabelText('Confirm New Password'), 'new-leaf');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));
    expect(screen.getByLabelText('Confirm New Password')).toHaveAccessibleDescription(
      'The passwords don’t match.',
    );
    await user.clear(screen.getByLabelText('Confirm New Password'));
    await user.type(screen.getByLabelText('Confirm New Password'), 'new-leaves');
    await user.click(screen.getByRole('button', { name: 'Reset Password' }));

    expect(heading('Password Changed')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back to log in' }));
    expect(heading('Log in')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue('ivy@example.com');
  });

  it('sends people who skip a step back to the start', () => {
    renderAt('/account/code');
    expect(heading('Forgot password?')).toBeInTheDocument();
    renderAt('/account/reset', { email: 'ivy@example.com' });
    expect(screen.getAllByRole('heading', { level: 1, name: 'Forgot password?' })).toHaveLength(2);
  });

  it('lets the code be sent again once the timer ends', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      renderAt('/account/code', { email: 'ivy@example.com' });
      const resend = screen.getByRole('button', { name: 'Send code again' });
      expect(resend).toBeDisabled();
      expect(screen.getByText(/04:00/)).toHaveTextContent('Available in 04:00');

      act(() => vi.advanceTimersByTime(RESEND_SECONDS * 1000));
      expect(resend).toBeEnabled();
      await user.click(resend);
      expect(screen.getByRole('status')).toHaveTextContent('Code sent again');
      expect(resend).toBeDisabled();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('account screens', () => {
  it.each([
    ['/account', undefined],
    ['/account/create', undefined],
    ['/account/log-in', undefined],
    ['/account/forgot', undefined],
    ['/account/code', { email: 'ivy@example.com' }],
    ['/account/reset', { verified: true }],
    ['/account/changed', undefined],
  ])('%s has no detectable accessibility violations', async (path, state) => {
    const { container } = renderAt(path, state);
    expect(await axeViolations(container)).toEqual([]);
  });
});

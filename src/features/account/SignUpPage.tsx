import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { getAccount, signInDemo } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow } from './accountFlow';
import styles from './Account.module.css';

/**
 * `Sign up` (`Login (Sign up)` and `Sign Up 1`): the ways in. The demo
 * account comes first, so testers are in with one tap. Google and Apple
 * aren't offered: the demo can't sign in with them. "Not now" keeps the app
 * usable without an account, as it always was.
 */
export function SignUpPage() {
  // Checked once: signing in here goes back where sign-in started, not to Settings.
  const [signedInAlready] = useState(() => getAccount() !== null);
  const { from, finish, goBack } = useAccountFlow();
  if (signedInAlready) return <Navigate to="/settings" replace />;

  function tryDemo() {
    signInDemo();
    finish();
  }

  return (
    <AccountScreen title="Sign up" photo onBack={goBack}>
      <p className={styles.lead}>
        Accounts are a demo: everything stays on this device, and nothing is sent anywhere.
      </p>
      <div className={styles.options}>
        <Button fullWidth icon="user" onClick={tryDemo}>
          Try the demo account
        </Button>
        <ButtonLink to="/account/create" state={{ from }} variant="secondary" fullWidth>
          Sign up with Email
        </ButtonLink>
      </div>
      <p className={styles.switch}>
        Already have an account?{' '}
        <Link to="/account/log-in" state={{ from }} className={styles.inlineLink}>
          Log in
        </Link>
      </p>
      <div className={styles.actions}>
        <Button variant="text" fullWidth onClick={finish}>
          Not now
        </Button>
      </div>
    </AccountScreen>
  );
}

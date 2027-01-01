import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, ButtonLink } from '@/design-system/components/Button';
import { Sheet } from '@/design-system/components/Sheet';
import { getAccount, signInDemo } from '@/lib/account';
import type { Account } from '@/lib/account';
import styles from './Hub.module.css';

/**
 * Liking, saving, commenting and posting need an account, as in a real
 * community. Signed out, the action opens a sheet with the one-tap demo
 * account; signing in there finishes the action.
 */
export function useSignInGate() {
  const location = useLocation();
  const [pending, setPending] = useState<((account: Account) => void) | null>(null);

  function gate(action: (account: Account) => void) {
    const account = getAccount();
    if (account) action(account);
    else setPending(() => action);
  }

  function tryDemo() {
    const account = signInDemo();
    pending?.(account);
    setPending(null);
  }

  const prompt = (
    <Sheet open={pending !== null} onClose={() => setPending(null)} title="Join the community">
      <p>
        Sign in to like, save, comment and post. Accounts are a demo: everything stays on this
        device.
      </p>
      <div className={styles.sheetActions}>
        <Button fullWidth icon="user" onClick={tryDemo}>
          Try the demo account
        </Button>
        <ButtonLink
          to="/account"
          state={{ from: `${location.pathname}${location.search}` }}
          variant="secondary"
          fullWidth
        >
          Log in or sign up
        </ButtonLink>
      </div>
    </Sheet>
  );

  return { gate, prompt };
}

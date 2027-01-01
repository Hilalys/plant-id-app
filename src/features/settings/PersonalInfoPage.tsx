import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { Toast } from '@/design-system/components/Toast';
import { emailProblem, updateAccount, useAccount } from '@/lib/account';
import { useFocusFirstError } from '@/features/account/accountFlow';
import { ProfileCard } from './ProfileCard';
import { SettingsSubpage } from './SettingsSubpage';
import styles from './SettingsPage.module.css';

type Errors = Partial<Record<'name' | 'email', string | undefined>>;

/** `Personal Information`: the demo account's name and email, changed on this device. */
export function PersonalInfoPage() {
  const account = useAccount();
  const [name, setName] = useState(account?.name ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState('');
  const formRef = useFocusFirstError(attempt);

  if (!account) return <Navigate to="/account" replace state={{ from: '/settings/personal' }} />;

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = {
      name: name.trim() ? undefined : 'Enter your name.',
      email: emailProblem(email),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setSaved('');
      setAttempt((n) => n + 1);
      return;
    }
    updateAccount({ name, email });
    setSaved('Saved on this device.');
  }

  return (
    <SettingsSubpage title="Personal Information">
      <ProfileCard account={account}>
        <p className={styles.profileEmail}>User ID {account.userId}</p>
      </ProfileCard>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <TextField
          label="Name Surname"
          autoComplete="name"
          value={name}
          onValueChange={setName}
          error={errors.name}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onValueChange={setEmail}
          error={errors.email}
        />
        <p className={styles.muted}>Kept on this device only. Nothing is sent anywhere.</p>
        <Button type="submit" fullWidth>
          Save
        </Button>
      </form>
      <Toast message={saved} onDismiss={() => setSaved('')} />
    </SettingsSubpage>
  );
}

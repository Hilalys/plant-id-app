import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { PASSWORD_MIN_LENGTH, passwordProblem } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow, useFocusFirstError } from './accountFlow';
import styles from './Account.module.css';

type Errors = Partial<Record<'password' | 'repeat', string | undefined>>;

/** `Reset Password`: a new password twice. Checked, then forgotten. */
export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { flow, from, goBack } = useAccountFlow();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const formRef = useFocusFirstError(attempt);

  if (!flow.verified) return <Navigate to="/account/forgot" replace state={{ from }} />;

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = passwordProblem(password);
    const found: Errors = {
      password: problem,
      repeat: !problem && repeat !== password ? 'The passwords don’t match.' : undefined,
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    navigate('/account/changed', { replace: true, state: { from, email: flow.email } });
  }

  return (
    <AccountScreen title="Reset Password" photo onBack={goBack}>
      <p className={styles.lead}>Please type something you’ll remember</p>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <TextField
          label="New Password"
          type="password"
          placeholder={`Must be at least ${PASSWORD_MIN_LENGTH} characters`}
          autoComplete="new-password"
          value={password}
          onValueChange={setPassword}
          error={errors.password}
        />
        <TextField
          label="Confirm New Password"
          type="password"
          placeholder="Repeat password"
          autoComplete="new-password"
          value={repeat}
          onValueChange={setRepeat}
          error={errors.repeat}
        />
        <div className={styles.actions}>
          <Button type="submit" fullWidth>
            Reset Password
          </Button>
        </div>
      </form>
    </AccountScreen>
  );
}

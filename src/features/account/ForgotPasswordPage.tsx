import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { emailProblem } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow, useFocusFirstError } from './accountFlow';
import styles from './Account.module.css';

/** `Forgot password` (Forgot Password 1): the email to "send" a code to. */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { flow, from, goBack } = useAccountFlow();
  const [email, setEmail] = useState(flow.email ?? '');
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const formRef = useFocusFirstError(attempt);

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem = emailProblem(email);
    setError(problem);
    if (problem) {
      setAttempt((n) => n + 1);
      return;
    }
    navigate('/account/code', { state: { from, email: email.trim() } });
  }

  return (
    <AccountScreen title="Forgot password?" photo onBack={goBack}>
      <p className={styles.lead}>
        Don’t worry! It happens. Please enter the email associated with your account.
      </p>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <TextField
          label="Email"
          type="email"
          placeholder="Enter your email address"
          autoComplete="email"
          value={email}
          onValueChange={setEmail}
          error={error}
        />
        <div className={styles.actions}>
          <Button type="submit" fullWidth>
            Send Code
          </Button>
        </div>
      </form>
    </AccountScreen>
  );
}

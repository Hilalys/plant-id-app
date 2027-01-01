import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { TextField } from '@/design-system/components/TextField';
import { emailProblem, passwordProblem, signIn, signInDemo } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow, useFocusFirstError } from './accountFlow';
import styles from './Account.module.css';

type Errors = Partial<Record<'email' | 'password', string | undefined>>;

/** `Log in`: any email and a password of 8 characters or more get in. */
export function LogInPage() {
  const { flow, from, finish, goBack } = useAccountFlow();
  const [email, setEmail] = useState(flow.email ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const formRef = useFocusFirstError(attempt);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = { email: emailProblem(email), password: passwordProblem(password) };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    signIn({ email });
    finish();
  }

  function tryDemo() {
    signInDemo();
    finish();
  }

  return (
    <AccountScreen title="Log in" onBack={goBack}>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <TextField
          label="Email"
          type="email"
          placeholder="Your email"
          autoComplete="email"
          value={email}
          onValueChange={setEmail}
          error={errors.email}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onValueChange={setPassword}
          error={errors.password}
        />
        <Link to="/account/forgot" state={{ from, email }} className={styles.forgot}>
          Forgot password?
        </Link>

        <p className={styles.divider}>Or</p>
        <Button variant="secondary" fullWidth icon="user" onClick={tryDemo}>
          Try the demo account
        </Button>

        <div className={styles.actions}>
          <Button type="submit" fullWidth>
            Log In
          </Button>
          <p className={styles.switch}>
            New here?{' '}
            <Link to="/account/create" state={{ from, email }} className={styles.inlineLink}>
              Create account
            </Link>
          </p>
        </div>
      </form>
    </AccountScreen>
  );
}

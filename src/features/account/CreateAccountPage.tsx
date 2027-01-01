import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { TextField } from '@/design-system/components/TextField';
import { emailProblem, passwordProblem, signIn, signInDemo } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow, useFocusFirstError } from './accountFlow';
import styles from './Account.module.css';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'terms', string | undefined>>;

/**
 * `Create account`: name, email, password and the terms. Any details work;
 * the password is checked for length, then forgotten.
 */
export function CreateAccountPage() {
  const { flow, from, finish, goBack } = useAccountFlow();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(flow.email ?? '');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const formRef = useFocusFirstError(attempt);

  function submit(event: FormEvent) {
    event.preventDefault();
    const found: Errors = {
      name: name.trim() ? undefined : 'Enter your name.',
      email: emailProblem(email),
      password: passwordProblem(password),
      terms: accepted ? undefined : 'Accept the terms and privacy policy to sign up.',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setAttempt((n) => n + 1);
      return;
    }
    signIn({ email, name });
    finish();
  }

  function tryDemo() {
    signInDemo();
    finish();
  }

  return (
    <AccountScreen title="Create account" onBack={goBack}>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <TextField
          label="Name Surname"
          placeholder="Your name"
          autoComplete="name"
          value={name}
          onValueChange={setName}
          error={errors.name}
        />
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
          autoComplete="new-password"
          hint="At least 8 characters. The demo checks it, then forgets it."
          value={password}
          onValueChange={setPassword}
          error={errors.password}
        />

        <p className={styles.divider}>Or</p>
        <Button variant="secondary" fullWidth icon="user" onClick={tryDemo}>
          Try the demo account
        </Button>

        <div className={styles.actions}>
          <div className={styles.check}>
            <label className={styles.checkLabel}>
              <input
                type="checkbox"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                aria-invalid={errors.terms ? true : undefined}
                aria-describedby={errors.terms ? 'terms-error' : undefined}
              />
              <span>
                I accept the <Link to="/settings/terms">terms</Link> and{' '}
                <Link to="/settings/privacy">privacy</Link> policy
              </span>
            </label>
            {errors.terms && (
              <p id="terms-error" className={styles.error}>
                <Icon name="warning" size="sm" />
                {errors.terms}
              </p>
            )}
          </div>
          <Button type="submit" fullWidth>
            Sign Up
          </Button>
          <p className={styles.switch}>
            Already have an account?{' '}
            <Link to="/account/log-in" state={{ from, email }} className={styles.inlineLink}>
              Log in
            </Link>
          </p>
        </div>
      </form>
    </AccountScreen>
  );
}

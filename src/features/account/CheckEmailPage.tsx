import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { Toast } from '@/design-system/components/Toast';
import { DEMO_RESET_CODE } from '@/lib/account';
import { AccountScreen } from './AccountScreen';
import { CodeField } from './CodeField';
import { useAccountFlow, useFocusFirstError } from './accountFlow';
import { formatClock, useCountdown } from './useCountdown';
import styles from './Account.module.css';

/** How long before "Send code again" works, as in the frame (03:59 after the first second). */
export const RESEND_SECONDS = 240;

/**
 * `Please check your email` (the code check). No email goes out in the demo,
 * so the screen shows the code to type.
 */
export function CheckEmailPage() {
  const navigate = useNavigate();
  const { flow, from, goBack } = useAccountFlow();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [resent, setResent] = useState('');
  const formRef = useFocusFirstError(attempt);
  const { left, restart } = useCountdown(RESEND_SECONDS);

  if (!flow.email) return <Navigate to="/account/forgot" replace state={{ from }} />;

  function submit(event: FormEvent) {
    event.preventDefault();
    const problem =
      code === DEMO_RESET_CODE
        ? undefined
        : code.length < DEMO_RESET_CODE.length
          ? `Enter all ${DEMO_RESET_CODE.length} digits.`
          : `That code doesn’t match. Use ${DEMO_RESET_CODE}, shown above.`;
    setError(problem);
    if (problem) {
      setAttempt((n) => n + 1);
      return;
    }
    navigate('/account/reset', {
      replace: true,
      state: { from, email: flow.email, verified: true },
    });
  }

  function resend() {
    restart();
    setResent(`Code sent again. In the demo it’s still ${DEMO_RESET_CODE}.`);
  }

  return (
    <AccountScreen title="Please check your email" photo onBack={goBack}>
      <p className={styles.lead}>
        We’ve sent a code to <strong>{flow.email}</strong>
      </p>
      <p className={styles.note}>
        <Icon name="info" />
        <span>
          This is a demo, so no email was sent. Your code is <strong>{DEMO_RESET_CODE}</strong>.
        </span>
      </p>
      <form ref={formRef} className={styles.form} noValidate onSubmit={submit}>
        <CodeField
          label="Enter the code"
          length={DEMO_RESET_CODE.length}
          value={code}
          onValueChange={setCode}
          error={error}
        />
        <div className={styles.actions}>
          <Button type="submit" fullWidth>
            Verify
          </Button>
          <div className={styles.resend}>
            <Button variant="text" size="small" disabled={left > 0} onClick={resend}>
              Send code again
            </Button>
            {left > 0 && (
              <span className={styles.timer}>
                <span className="visually-hidden">Available in </span>
                {formatClock(left)}
              </span>
            )}
          </div>
        </div>
      </form>
      <Toast message={resent} onDismiss={() => setResent('')} />
    </AccountScreen>
  );
}

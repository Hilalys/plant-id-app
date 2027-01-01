import { useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { AccountScreen } from './AccountScreen';
import { useAccountFlow } from './accountFlow';
import styles from './Account.module.css';

/** `Password changed`: the end of the reset, back to Log in. */
export function PasswordChangedPage() {
  const navigate = useNavigate();
  const { flow, from } = useAccountFlow();

  return (
    <AccountScreen title="Password Changed" photo>
      <p className={styles.lead}>Your password has been changed successfully.</p>
      <p className={styles.switch}>
        In the demo nothing is saved, so any password of 8 characters works.
      </p>
      <Button
        fullWidth
        onClick={() =>
          navigate('/account/log-in', { replace: true, state: { from, email: flow.email } })
        }
      >
        Back to log in
      </Button>
    </AccountScreen>
  );
}

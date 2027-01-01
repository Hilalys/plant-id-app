import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { lightStatusBar } from '@/app/stage/phoneFrame';
import { Button } from '@/design-system/components/Button';
import { markOnboardingSeen } from '@/lib/onboarding';
import { onboardingSteps } from './steps';
import styles from './OnboardingPage.module.css';

/**
 * Onboarding_1 cards 1–4 at /welcome/1–4 (no paywall). Each card is its
 * own route, so the browser's Back button works and focus moves to the new
 * headline; cards 2–4 also have a Back button for installed use without
 * browser controls. Skip and the last Next both remember onboarding on this device.
 */
export function OnboardingPage() {
  const navigate = useNavigate();
  const { step } = useParams();
  const index = Number(step) - 1;
  const current = onboardingSteps[index];
  if (!Number.isInteger(index) || !current) return <Navigate to="/welcome/1" replace />;

  const total = onboardingSteps.length;
  const isLast = index === total - 1;

  function finish() {
    markOnboardingSeen();
    navigate('/', { replace: true });
  }

  // The last card's Next goes on to Sign up, as in the frames (the paywall
  // between them is never built). Sign up can be left for later from there.
  function toSignUp() {
    markOnboardingSeen();
    navigate('/account', { replace: true, state: { from: '/' } });
  }

  return (
    <div className={styles.page} {...lightStatusBar}>
      <div className={styles.hero}>
        {/* Hilal's photo; decorative, so screen readers go straight to the headline. */}
        <img src={current.image} alt="" className={styles.photo} decoding="async" />
      </div>
      <header className={styles.top}>
        <button type="button" className={styles.skip} onClick={finish}>
          Skip
        </button>
      </header>
      <main className={styles.sheet}>
        <p className="visually-hidden">
          Step {index + 1} of {total}
        </p>
        <ol className={styles.progress} aria-hidden="true">
          {onboardingSteps.map((item, i) => (
            <li key={item.title} className={i === index ? styles.current : undefined} />
          ))}
        </ol>
        <h1 className={styles.title}>{current.title}</h1>
        <p className={styles.body}>{current.body}</p>
        <div className={styles.action}>
          <Button
            fullWidth
            onClick={() => (isLast ? toSignUp() : navigate(`/welcome/${index + 2}`))}
          >
            Next
          </Button>
          {/* A way back without browser controls (installed app). */}
          {index > 0 && (
            <Button variant="text" fullWidth onClick={() => navigate(`/welcome/${index}`)}>
              Back
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}

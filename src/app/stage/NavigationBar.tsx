import styles from './NavigationBar.module.css';

type NavigationBarProps = {
  onBack: () => void;
  onHome: () => void;
};

/**
 * Android's two navigation buttons under the phone's screen, so testers
 * can go back from anywhere. Part of the drawn phone, outside the app: an open
 * sheet never covers it, and a real phone has its own.
 */
export function NavigationBar({ onBack, onHome }: NavigationBarProps) {
  return (
    <div className={styles.bar} role="group" aria-label="Phone buttons">
      <button
        type="button"
        className={styles.button}
        aria-label="Home"
        title="Home"
        onClick={onHome}
      >
        <span className={styles.home} />
      </button>
      <button
        type="button"
        className={styles.button}
        aria-label="Back"
        title="Back"
        onClick={onBack}
      >
        <svg className={styles.back} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path
            d="M12 2.5v11L3 8z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

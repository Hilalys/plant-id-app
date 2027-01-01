import type { CSSProperties } from 'react';
import { useClock } from './clock';
import { outerWindow } from './phoneFrame';
import styles from './StatusBar.module.css';

/** Part of the picture of a phone, not a reading of the visitor's own battery. */
const BATTERY_LEVEL = 87;

/**
 * The top of an iPhone's screen, either side of the camera: time, signal,
 * Wi-Fi and battery. Only inside the phone frame; a real phone has its own.
 */
export function StatusBar() {
  return outerWindow() ? <StatusBarContent /> : null;
}

function StatusBarContent() {
  const time = useClock();
  return (
    <div className={styles.bar} aria-hidden="true">
      <span className={styles.side}>{time}</span>
      <span className={styles.side}>
        <svg className={styles.icon} viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg
          className={styles.icon}
          viewBox="0 0 18 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        >
          <path d="M1.5 4.2a10.6 10.6 0 0 1 15 0M4.6 7.4a6.2 6.2 0 0 1 8.8 0" />
          <circle cx="9" cy="10.4" r="1.6" fill="currentColor" stroke="none" />
        </svg>
        <span
          className={styles.battery}
          style={{ '--battery-level': `${BATTERY_LEVEL}%` } as CSSProperties}
        >
          {BATTERY_LEVEL}
        </span>
      </span>
    </div>
  );
}

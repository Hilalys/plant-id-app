import styles from './SampleWeather.module.css';

/**
 * The weather line of Hilal's Home frame. It always says the same: real
 * weather would need the visitor's location and an outside server.
 */
export function SampleWeather() {
  return (
    <p className={styles.weather}>
      <svg className={styles.icon} viewBox="0 0 24 21" aria-hidden="true">
        <defs>
          <linearGradient id="weather-sun" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0.1" className={styles.sunLight} />
            <stop offset="1" className={styles.sunDark} />
          </linearGradient>
          <linearGradient id="weather-cloud" x1="0.7" y1="0" x2="0.2" y2="1">
            <stop offset="0.2" className={styles.cloudLight} />
            <stop offset="1" className={styles.cloudShade} />
          </linearGradient>
        </defs>
        <circle cx="7.5" cy="7.5" r="7.2" fill="url(#weather-sun)" />
        <path
          d="M6.2 21a4 4 0 0 1-.5-7.9 4.6 4.6 0 0 1 2.7-.1 5.9 5.9 0 0 1 11.3 1.6A3.3 3.3 0 0 1 20 21Z"
          fill="url(#weather-cloud)"
        />
      </svg>
      <span>
        <span className="visually-hidden">Sample weather: </span>17°C, Istanbul
      </span>
    </p>
  );
}

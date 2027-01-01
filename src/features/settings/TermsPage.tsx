import { SettingsSubpage } from './SettingsSubpage';
import styles from './SettingsPage.module.css';

/** `Terms of Service`, in plain words, for a prototype. */
export function TermsPage() {
  return (
    <SettingsSubpage title="Terms of Service">
      <div className={styles.text}>
        <p className={styles.muted}>Plant ID is a design prototype, not a product.</p>
        <h2>Using the app</h2>
        <p>
          You can use Plant ID for free, to learn about plants. There are no paid plans and no
          limits on scans.
        </p>
        <h2>Answers are guesses</h2>
        <ul>
          <li>Identification can be wrong. It is a starting point, not advice.</li>
          <li>
            Never eat, touch or give a pet any plant or mushroom based on this app. A plant or
            mushroom without a warning is not safe because of that.
          </li>
          <li>Toxicity notes are warnings, never a promise that something is harmless.</li>
        </ul>
        <h2>The Hub and the account</h2>
        <p>
          The Hub, the account and the profile are demos with fictional people. What you post stays
          on your device and nobody else sees it.
        </p>
      </div>
    </SettingsSubpage>
  );
}

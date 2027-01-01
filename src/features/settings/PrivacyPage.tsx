import { SettingsSubpage } from './SettingsSubpage';
import styles from './SettingsPage.module.css';

/** `Privacy Policy`: what the app keeps, and where. */
export function PrivacyPage() {
  return (
    <SettingsSubpage title="Privacy Policy">
      <div className={styles.text}>
        <p className={styles.muted}>Short version: everything stays on your device.</p>
        <h2>Photos</h2>
        <p>
          Photos are identified on your phone. They are never uploaded. Scan History keeps a small
          copy on this device until you clear it.
        </p>
        <h2>Account and Hub</h2>
        <p>
          The demo account keeps a name, an email and a made-up user ID on this device. Passwords
          are checked for length and then forgotten; they are never stored. Hub posts, comments,
          likes and saves stay on this device too.
        </p>
        <h2>No tracking</h2>
        <p>No analytics, no ads, no cookies for tracking, and no calls to outside servers.</p>
        <h2>Removing your data</h2>
        <p>
          Settings › Delete Account removes the account and your Hub activity. Clearing this site’s
          data in your browser removes everything else.
        </p>
      </div>
    </SettingsSubpage>
  );
}

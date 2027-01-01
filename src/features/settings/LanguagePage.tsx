import { SettingsSubpage } from './SettingsSubpage';
import styles from './SettingsPage.module.css';

/** Languages planned for later: listed, not yet selectable. */
const later = ['Türkçe', 'Deutsch', 'Español', 'Français'];

/** `Select Language`: English only for now; the others are shown as coming later. */
export function LanguagePage() {
  return (
    <SettingsSubpage title="Select Language">
      <fieldset className={styles.languages} aria-describedby="language-note">
        <legend className="visually-hidden">App language</legend>
        <label className={styles.language}>
          <span>English</span>
          <input type="radio" name="language" value="en" checked readOnly />
        </label>
        {later.map((language) => (
          <label key={language} className={styles.language}>
            <span>
              {language} <span className={styles.muted}>(later)</span>
            </span>
            <input type="radio" name="language" value={language} disabled />
          </label>
        ))}
      </fieldset>
      <p id="language-note" className={styles.muted}>
        The prototype is in English for now. More languages are planned for later.
      </p>
    </SettingsSubpage>
  );
}

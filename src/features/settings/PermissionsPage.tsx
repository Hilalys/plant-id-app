import { SettingsSubpage } from './SettingsSubpage';
import { usePermission } from './usePermission';
import styles from './SettingsPage.module.css';

/**
 * `Permissions` (a row on `settings`; no frame exported): what the app may
 * use on this device and why. Only the camera is ever asked for.
 */
export function PermissionsPage() {
  const camera = usePermission('camera');
  return (
    <SettingsSubpage title="Permissions">
      <ul className={styles.group} aria-label="Permissions">
        <li className={styles.permission}>
          <p className={styles.permissionHead}>
            <span className={styles.rowLabel}>Camera</span>
            <span className={styles.rowValue}>{camera}</span>
          </p>
          <p className={styles.muted}>
            For scanning and the light meter. Photos are looked at on this device and never
            uploaded. The app asks the first time you open the camera.
            {camera === 'Blocked' &&
              ' To allow it again, open your browser’s settings for this site and allow the camera.'}
          </p>
        </li>
        <li className={styles.permission}>
          <p className={styles.permissionHead}>
            <span className={styles.rowLabel}>Storage on this device</span>
            <span className={styles.rowValue}>Always</span>
          </p>
          <p className={styles.muted}>
            Keeps your Garden, scans, reminders, chats and settings on this device. Nothing is sent
            anywhere.
          </p>
        </li>
        <li className={styles.permission}>
          <p className={styles.permissionHead}>
            <span className={styles.rowLabel}>Notifications</span>
            <span className={styles.rowValue}>Not used</span>
          </p>
          <p className={styles.muted}>
            Reminders show inside the app, on Home and in Reminders, so the app never asks to send
            notifications. You can also add reminders to your calendar.
          </p>
        </li>
        <li className={styles.permission}>
          <p className={styles.permissionHead}>
            <span className={styles.rowLabel}>Location and microphone</span>
            <span className={styles.rowValue}>Not used</span>
          </p>
          <p className={styles.muted}>The app never asks for them.</p>
        </li>
      </ul>
    </SettingsSubpage>
  );
}

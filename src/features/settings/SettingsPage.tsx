import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { IconButton } from '@/design-system/components/IconButton';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { Sheet } from '@/design-system/components/Sheet';
import { Toast } from '@/design-system/components/Toast';
import { Toggle } from '@/design-system/components/Toggle';
import { signInDemo, signOut, useAccount } from '@/lib/account';
import { clearDownloads, formatBytes, storageUsed } from '@/lib/offline';
import { setPreference, usePreferences } from '@/lib/preferences';
import { deleteAccountData } from './accountActions';
import { matchesSearch, supportLinks } from './settingsItems';
import { ProfileCard } from './ProfileCard';
import { SettingsButtonRow, SettingsInfoRow, SettingsLinkRow } from './SettingsRow';
import { useCopy } from './useCopy';
import styles from './SettingsPage.module.css';

type Confirm = 'log-out' | 'delete' | 'clear-cache' | null;

/**
 * `settings` (`421:44562`) and its Account / General Settings groups. The
 * Get Premium banner and Restore Purchase are left out: every feature is free.
 * Autosave Photos, Permissions and Clear Cache follow the frame.
 */
export function SettingsPage() {
  const account = useAccount();
  const preferences = usePreferences();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [confirm, setConfirm] = useState<Confirm>(null);
  const { message, setMessage, copy } = useCopy();
  const [used, setUsed] = useState<number | undefined>();

  useEffect(() => {
    let active = true;
    void storageUsed().then((bytes) => active && setUsed(bytes));
    return () => {
      active = false;
    };
  }, []);

  const show = (label: string, keywords?: string) => matchesSearch(query, label, keywords);
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));

  const accountRows = account
    ? [
        show('Personal Information', 'name email profile picture photo') && (
          <li key="personal">
            <SettingsLinkRow
              to="/settings/personal"
              icon="user-edit"
              label="Personal Information"
            />
          </li>
        ),
        show('User ID') && (
          <li key="id">
            <SettingsInfoRow icon="user-id" label="User ID">
              <span className={styles.rowValue}>{account.userId}</span>
              <IconButton
                icon="copy"
                iconSize="sm"
                label="Copy User ID"
                onClick={() => void copy(account.userId, 'User ID')}
              />
            </SettingsInfoRow>
          </li>
        ),
      ]
    : [
        show('Sign up or log in', 'account') && (
          <li key="sign-up">
            <SettingsLinkRow
              to="/account"
              state={{ from: '/settings' }}
              icon="user"
              label="Sign up or log in"
            />
          </li>
        ),
      ];

  const generalRows = [
    show('Select Language', 'english') && (
      <li key="language">
        <SettingsLinkRow
          to="/settings/language"
          icon="language"
          label="Select Language"
          value="English"
        />
      </li>
    ),
    show('Notifications', 'reminders') && (
      <li key="notifications" className={styles.toggleRow}>
        <Toggle
          variant="row"
          icon="reminder"
          label="Notifications"
          aria-describedby="notifications-hint"
          checked={preferences.notifications}
          onCheckedChange={(on) => setPreference('notifications', on)}
        />
        <p id="notifications-hint" className={styles.rowHint}>
          Shows reminders that are due on Home.
        </p>
      </li>
    ),
    show('Autosave Photos to Album', 'camera pictures download') && (
      <li key="autosave" className={styles.toggleRow}>
        <Toggle
          variant="row"
          icon="download"
          label="Autosave Photos to Album"
          aria-describedby="autosave-hint"
          checked={preferences.autosavePhotos}
          onCheckedChange={(on) => setPreference('autosavePhotos', on)}
        />
        <p id="autosave-hint" className={styles.rowHint}>
          Saves each photo you take with the camera to your device after a scan.
        </p>
      </li>
    ),
    show('Permissions', 'camera privacy') && (
      <li key="permissions">
        <SettingsLinkRow to="/settings/permissions" icon="shield" label="Permissions" />
      </li>
    ),
    show('Clear Cache', 'storage space downloads') && (
      <li key="cache">
        <SettingsButtonRow
          icon="shield"
          label="Clear Cache"
          value={used === undefined ? undefined : formatBytes(used)}
          onClick={() => setConfirm('clear-cache')}
        />
      </li>
    ),
  ];

  const supportRows = supportLinks
    .filter((link) => show(link.label, link.keywords))
    .map((link) => (
      <li key={link.to}>
        <SettingsLinkRow to={link.to} icon={link.icon} label={link.label} />
      </li>
    ));

  const sessionRows = account
    ? [
        show('Log out', 'sign out') && (
          <li key="log-out">
            <SettingsButtonRow
              icon="logout"
              label="Log out"
              onClick={() => setConfirm('log-out')}
            />
          </li>
        ),
        show('Delete Account', 'remove') && (
          <li key="delete">
            <SettingsButtonRow
              icon="delete"
              label="Delete Account"
              tone="danger"
              onClick={() => setConfirm('delete')}
            />
          </li>
        ),
      ]
    : [];

  const groups = [
    { id: 'account', title: 'Account', rows: accountRows.filter(Boolean) },
    { id: 'general', title: 'General Settings', rows: generalRows.filter(Boolean) },
    { id: 'support', title: 'Support', rows: supportRows },
    { id: 'session', title: 'Session', rows: sessionRows.filter(Boolean), hideTitle: true },
  ].filter((group) => group.rows.length > 0);

  function logOut() {
    signOut();
    setConfirm(null);
    setMessage('You’re logged out. Your Garden stays on this device.');
  }

  async function clearCache() {
    setConfirm(null);
    await clearDownloads();
    setUsed(await storageUsed());
    setMessage('Cache cleared. Photos and scan models download again when you next need them.');
  }

  function deleteAccount() {
    deleteAccountData();
    setConfirm(null);
    setMessage('Your demo account and Hub activity were deleted from this device.');
  }

  return (
    <main className={styles.page}>
      <ScreenHeader title="Settings" onBack={goBack} />

      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchField
          label="Search in settings"
          placeholder="Search in settings"
          value={query}
          onValueChange={setQuery}
        />
      </form>

      {account ? (
        <ProfileCard account={account}>
          <p className={styles.profileEmail}>{account.email}</p>
          {account.demo && <p className={styles.profileEmail}>Demo account</p>}
        </ProfileCard>
      ) : (
        query === '' && (
          <section className={styles.signedOut} aria-labelledby="signed-out-heading">
            <h2 id="signed-out-heading" className={styles.signedOutTitle}>
              You’re not signed in
            </h2>
            <p>Sign in to post, comment and save in the Hub. Accounts are a demo on this device.</p>
            <Button
              fullWidth
              icon="user"
              onClick={() => {
                signInDemo();
                setMessage('Signed in as the demo user, Ivy Moss.');
              }}
            >
              Try the demo account
            </Button>
          </section>
        )
      )}

      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`settings-${group.id}`}>
          <h2
            id={`settings-${group.id}`}
            className={group.hideTitle ? 'visually-hidden' : styles.groupTitle}
          >
            {group.title}
          </h2>
          <ul className={styles.group}>{group.rows}</ul>
        </section>
      ))}

      {groups.length === 0 && (
        <EmptyState>
          <p>No settings match “{query.trim()}”.</p>
        </EmptyState>
      )}

      <Toast message={message} onDismiss={() => setMessage('')} />

      <Sheet open={confirm === 'log-out'} onClose={() => setConfirm(null)} title="Log out?">
        <p>Your Garden, scans and reminders stay on this device. You can sign in again any time.</p>
        <div className={styles.sheetActions}>
          <Button fullWidth onClick={logOut}>
            Log out
          </Button>
          <Button variant="secondary" fullWidth onClick={() => setConfirm(null)}>
            Cancel
          </Button>
        </div>
      </Sheet>

      <Sheet open={confirm === 'clear-cache'} onClose={() => setConfirm(null)} title="Clear cache?">
        <p>
          This removes the plant photos and scan models the app downloaded, to free space. They
          download again when you next need them, so scanning needs a connection once more. Your
          Garden, scans, reminders and chats stay.
        </p>
        <div className={styles.sheetActions}>
          <Button fullWidth onClick={() => void clearCache()}>
            Clear cache
          </Button>
          <Button variant="secondary" fullWidth onClick={() => setConfirm(null)}>
            Cancel
          </Button>
        </div>
      </Sheet>

      <Sheet open={confirm === 'delete'} onClose={() => setConfirm(null)} title="Delete account?">
        <p>
          This deletes the demo account and your posts, comments, likes and saves in the Hub from
          this device. It can’t be undone. Your Garden, scans and reminders stay.
        </p>
        <div className={styles.sheetActions}>
          <Button fullWidth onClick={deleteAccount}>
            Delete account
          </Button>
          <Button variant="secondary" fullWidth onClick={() => setConfirm(null)}>
            Cancel
          </Button>
        </div>
      </Sheet>
    </main>
  );
}

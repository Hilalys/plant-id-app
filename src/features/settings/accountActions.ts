import { signOut } from '@/lib/account';
import { clearHub } from '@/lib/hub';

/**
 * Delete Account: forgets the demo account and everything done in the Hub on
 * this device. The Garden, scans and reminders stay: they never needed an
 * account.
 */
export function deleteAccountData(): void {
  clearHub();
  signOut();
}

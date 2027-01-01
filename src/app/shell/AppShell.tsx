import { Outlet } from 'react-router-dom';
import { TabBar } from '@/design-system/components/TabBar';
import styles from './AppShell.module.css';
import { tabItems } from './tabItems';

/**
 * The app frame for the tab screens: page content in <main>, the tab bar
 * fixed at the bottom. The nav comes after main in the DOM, so keyboard and
 * screen reader users reach the page first, the tab bar last. Screens a tab
 * leads to (Search, Set Reminder…) leave the bar out and go back with the arrow.
 */
export function AppShell({ tabBar = true }: { tabBar?: boolean }) {
  return (
    <div className={tabBar ? styles.shell : `${styles.shell} ${styles.plain}`}>
      <main className={styles.main}>
        <Outlet />
      </main>
      {tabBar && (
        <div className={styles.tabBar}>
          <div className={styles.tabBarInner}>
            <TabBar items={tabItems} scan={{ to: '/scan', label: 'Scan' }} />
          </div>
        </div>
      )}
    </div>
  );
}

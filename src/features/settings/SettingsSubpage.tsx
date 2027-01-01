import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import styles from './SettingsPage.module.css';

/** The frame of a screen opened from Settings: back to Settings, its title, its content. */
export function SettingsSubpage({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const goBack = () => (location.key === 'default' ? navigate('/settings') : navigate(-1));
  return (
    <main className={styles.page}>
      <ScreenHeader title={title} onBack={goBack} />
      {children}
    </main>
  );
}

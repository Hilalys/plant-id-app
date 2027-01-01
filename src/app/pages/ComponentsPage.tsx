import { useNavigate } from 'react-router-dom';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { TokenPreview } from '@/design-system/tokens/TokenPreview';
import { ButtonsPreview } from '../preview/ButtonsPreview';
import { InputsPreview } from '../preview/InputsPreview';
import { LayoutPreview } from '../preview/LayoutPreview';
import styles from './Page.module.css';

/** /components: every design-system component in one place, for review. */
export function ComponentsPage() {
  const navigate = useNavigate();
  return (
    <main className={styles.frame}>
      <ScreenHeader title="Components" onBack={() => navigate('/')} backLabel="Back to Home" />
      <ButtonsPreview />
      <InputsPreview />
      <LayoutPreview />
      <TokenPreview />
    </main>
  );
}

import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';

/** 404: shown inside the app shell, so the tab bar still offers a way out. */
export function NotFoundPage() {
  return (
    <>
      <ScreenHeader title="Page not found" />
      <EmptyState>
        <p>There’s no page at this address. It may have moved, or the link may be mistyped.</p>
        <ButtonLink to="/">Go to Home</ButtonLink>
      </EmptyState>
    </>
  );
}

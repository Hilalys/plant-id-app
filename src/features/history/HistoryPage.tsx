import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ButtonLink } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { EmptyState, SearchStatus } from '@/design-system/components/EmptyState';
import { ListRow } from '@/design-system/components/ListRow';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { SearchField } from '@/design-system/components/SearchField';
import { usePhotoUrl } from '@/features/scan/result/usePhotoUrl';
import { filterHistory, historyRow } from './scanHistory';
import type { HistoryRow } from './scanHistory';
import { useScanHistory } from './useScanHistory';
import styles from './HistoryPage.module.css';

/**
 * Scan History (`421:38041`): past scans with their photo, newest first,
 * and a search over the names. Reached from the camera's History link.
 */
export function HistoryPage() {
  const history = useScanHistory();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const rows = useMemo(
    () => (history.status === 'ready' ? history.scans.map(historyRow) : []),
    [history],
  );
  const shown = filterHistory(rows, query);
  const goBack = () => (location.key === 'default' ? navigate('/scan') : navigate(-1));

  return (
    <main className={styles.page}>
      <ScreenHeader title="Scan History" onBack={goBack} />

      {history.status === 'loading' && (
        <p className={styles.lead} role="status">
          Opening your scans…
        </p>
      )}

      {history.status === 'unavailable' && (
        <Card>
          <p>
            This browser isn&apos;t letting the app save on this device, so there is no history.
            Private browsing often blocks it; a regular window should work.
          </p>
        </Card>
      )}

      {history.status === 'ready' && rows.length === 0 && (
        <EmptyState title="No scans yet">
          <p>Plants you scan are listed here, with their photo. They stay on this device.</p>
          <ButtonLink to="/scan">Scan a plant</ButtonLink>
        </EmptyState>
      )}

      {rows.length > 0 && (
        <>
          <form role="search" onSubmit={(event) => event.preventDefault()}>
            <SearchField
              label="Search in Scan History"
              placeholder="Search in Scan History"
              value={query}
              onValueChange={setQuery}
            />
          </form>
          <SearchStatus none={shown.length === 0}>
            {summary(rows.length, shown.length, query.trim())}
          </SearchStatus>
          {shown.length > 0 && (
            <ul className={styles.rows} aria-label="Past scans">
              {shown.map((row) => (
                <li key={row.scan.id}>
                  <HistoryItem row={row} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}

function summary(total: number, shown: number, query: string) {
  if (!query) return `${total === 1 ? '1 scan' : `${total} scans`}, newest first`;
  if (shown === 0) return `No scans match “${query}”.`;
  return `${shown === 1 ? '1 scan matches' : `${shown} scans match`} “${query}”`;
}

function HistoryItem({ row }: { row: HistoryRow }) {
  const photoUrl = usePhotoUrl(row.scan.thumbnail);
  return (
    <ListRow
      to={row.href}
      title={row.title}
      subtitle={row.detail}
      imageSrc={photoUrl}
      fallbackIcon="scan"
    />
  );
}

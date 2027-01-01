import { ButtonLink } from '@/design-system/components/Button';
import { EmptyState } from '@/design-system/components/EmptyState';
import { ListRow } from '@/design-system/components/ListRow';
import { conditionForLabel, conditionId } from '@/data/leafConditions';
import { historyRow } from '@/features/history/scanHistory';
import type { HistoryRow } from '@/features/history/scanHistory';
import { useScanHistory } from '@/features/history/useScanHistory';
import { usePhotoUrl } from '@/features/scan/result/usePhotoUrl';
import { leafProblemPhoto } from '@/lib/images';
import styles from './GardenPage.module.css';

/** Garden › Diagnoses: your leaf checks from Scan History, newest first. */
export function DiagnosesTab() {
  const history = useScanHistory();
  if (history.status === 'loading') return <p className={styles.lead}>Opening your checks…</p>;
  if (history.status === 'unavailable') {
    return (
      <p className={styles.lead}>
        This browser isn’t letting the app save on this device, so there are no checks to show.
      </p>
    );
  }
  const rows = history.scans.filter((scan) => scan.subject === 'diagnosis').map(historyRow);
  if (rows.length === 0) {
    return (
      <EmptyState picture="leaf" title="No leaf checks yet">
        <p>Check a leaf with Diagnose, and the result is kept here, on this device.</p>
        <ButtonLink to="/scan?mode=diagnose">Check a leaf</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <ul className={styles.rows} aria-label="Your leaf checks">
      {rows.map((row) => (
        <li key={row.scan.id}>
          <DiagnosisRow row={row} />
        </li>
      ))}
    </ul>
  );
}

function DiagnosisRow({ row }: { row: HistoryRow }) {
  const photo = usePhotoUrl(row.scan.thumbnail);
  const condition = row.scan.label ? conditionForLabel(row.scan.label) : undefined;
  return (
    <ListRow
      to={condition ? `/diagnoses/${conditionId(condition)}` : undefined}
      title={condition ? `${row.title}: ${condition.name}` : row.title}
      subtitle={row.detail}
      imageSrc={photo ?? (condition && leafProblemPhoto(conditionId(condition)))}
      fallbackIcon="leaf"
    />
  );
}

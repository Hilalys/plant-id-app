import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import { resultCardText } from './identificationText';
import type { ScanOutcome } from './result/scanOutcome';
import type { ScanRef } from './result/scanStore';
import { usePhotoUrl } from './result/usePhotoUrl';
import styles from './ResultCard.module.css';

export type ResultCardProps = {
  outcome: ScanOutcome;
  scanRef: ScanRef;
  linkRef: Ref<HTMLAnchorElement>;
};

/**
 * The result over the camera (Scan_identify_plant with the Oleander card):
 * the photo, the answer and a chevron. The whole card is one link to the
 * full result, so the next plant can be scanned right away.
 */
export function ResultCard({ outcome, scanRef, linkRef }: ResultCardProps) {
  const photoUrl = usePhotoUrl(outcome.photo);
  const { title, detail } = resultCardText(outcome);

  return (
    <Link ref={linkRef} to="/scan/result" state={scanRef} className={styles.card}>
      <span className={styles.thumb}>
        {photoUrl && <img src={photoUrl} alt="" className={styles.image} />}
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <span className={styles.detail}>{detail}</span>
      </span>
      <Icon name="chevron-right" size="row" />
    </Link>
  );
}

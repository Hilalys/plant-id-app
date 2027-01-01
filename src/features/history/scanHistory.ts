import { makeThumbnail } from '@/lib/camera';
import { recordScan } from '@/lib/storage';
import type { NewScan, ScanRecord } from '@/lib/storage';
import { confidenceWords } from '@/features/scan/identificationText';
import { nameMatch } from '@/features/scan/plantNames';
import { mushroomName } from '@/data/mushrooms';
import { MUSHROOM_MATCH_WORDS, mushroomAnswer } from '@/features/scan/result/mushroomOutcome';
import { diagnosisHistory } from '@/features/scan/result/diagnosisOutcome';
import { resultView } from '@/features/scan/result/scanOutcome';
import { cropForLabel } from '@/data/leafConditions';
import type { ScanOutcome } from '@/features/scan/result/scanOutcome';

/** What a finished scan leaves in Scan History: its best answer, if it had one. */
export function historyEntry(outcome: ScanOutcome): NewScan {
  if (outcome.mode === 'mushroom') {
    const answer = mushroomAnswer(outcome);
    return answer
      ? { subject: 'mushroom', label: answer.label, score: answer.score }
      : { subject: 'mushroom' };
  }
  if (outcome.mode === 'diagnose') {
    const kept = diagnosisHistory(outcome.predictions);
    return kept ? { subject: 'diagnosis', ...kept } : { subject: 'diagnosis' };
  }
  const view = resultView(outcome, new URLSearchParams());
  const best = outcome.predictions[0];
  if (view.kind === 'none' || !best) return {};
  return { label: best.label, score: best.score };
}

/**
 * Saves a scan to history in the background. It never gets in the way of
 * the result: when the device can't save, history just doesn't grow.
 */
export async function rememberScan(outcome: ScanOutcome): Promise<void> {
  try {
    const thumbnail = await makeThumbnail(outcome.photo);
    await recordScan({ ...historyEntry(outcome), ...(thumbnail && { thumbnail }) });
  } catch {
    // Storage blocked (some private windows): nothing to keep.
  }
}

export type HistoryRow = {
  readonly scan: ScanRecord;
  readonly title: string;
  /** "Likely · Golden pothos" style second line parts. */
  readonly detail: string;
  /** Our Plant or Mushroom Page, when we have notes on it. */
  readonly href: string | undefined;
  /** Text the search looks through: common and scientific names. */
  readonly searchText: string;
};

const sameYear = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});
const otherYear = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "17 Dec, 01:37" this year (in the person's own format); "17 Dec 2025" before. */
export function scanDate(time: number, now = Date.now()): string {
  const year = (t: number) => new Date(t).getFullYear();
  return (year(time) === year(now) ? sameYear : otherYear).format(time);
}

export function historyRow(scan: ScanRecord): HistoryRow {
  const when = scanDate(scan.scannedAt);
  if (!scan.label) {
    return { scan, title: 'Not sure', detail: when, href: undefined, searchText: 'not sure' };
  }
  if (scan.subject === 'diagnosis') {
    const crop = cropForLabel(scan.label)?.name ?? 'Plant';
    const score = scan.score === undefined ? undefined : Math.round(scan.score * 100);
    return {
      scan,
      title: crop,
      detail: [score === undefined ? 'Health check' : `Health score ${score}`, when].join(' · '),
      href: undefined,
      searchText: [crop, 'diagnose health check'].join(' ').toLowerCase(),
    };
  }
  if (scan.subject === 'mushroom') {
    const { name, scientificName, mushroom } = mushroomName(scan.label);
    return {
      scan,
      title: name,
      // Never more than "Possible" for a mushroom, whatever the score.
      detail: `${MUSHROOM_MATCH_WORDS} · ${when}`,
      href: mushroom && `/mushrooms/${mushroom.id}`,
      searchText: [name, scientificName, 'mushroom'].join(' ').toLowerCase(),
    };
  }
  const { name, scientificName, plant } = nameMatch(scan.label);
  const confidence = scan.score === undefined ? undefined : confidenceWords(scan.score);
  return {
    scan,
    title: name,
    detail: [confidence && `${confidence} match`, when].filter(Boolean).join(' · '),
    href: plant && `/plants/${plant.id}`,
    searchText: [name, scientificName, scan.label].join(' ').toLowerCase(),
  };
}

/** Rows whose names contain every word typed, in any order. */
export function filterHistory(rows: readonly HistoryRow[], query: string): HistoryRow[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => words.every((word) => row.searchText.includes(word)));
}

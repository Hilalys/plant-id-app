import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '@/design-system/components/Icon';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { confidenceWords, photoTip } from '../identificationText';
import { nameMatch } from '../plantNames';
import { resultView } from './scanOutcome';
import type { ResultView } from './scanOutcome';
import { MatchesView } from './MatchesView';
import { findScan } from './scanStore';
import { MatchView } from './MatchView';
import { DiagnosisResultView } from './DiagnosisResultView';
import { diagnose, diagnosisSummary } from './diagnosisOutcome';
import { MushroomResultView } from './MushroomResultView';
import { mushroomAnswer, mushroomSummary } from './mushroomOutcome';
import { NoMatchView } from './NoMatchView';
import { usePhotoUrl } from './usePhotoUrl';
import styles from './ResultPage.module.css';

const HEADING_ID = 'result-title';
/** ms; long enough for screen readers to register the empty live region first. */
const ANNOUNCE_DELAY = 100;

const titles: Record<ResultView['kind'], string> = {
  match: 'Scan Result',
  matches: 'Potential results',
  none: 'Result',
};

function summary(view: ResultView): string {
  switch (view.kind) {
    case 'match':
      return `${confidenceWords(view.prediction.score)} match: ${nameMatch(view.prediction.label).name}.`;
    case 'matches':
      return 'A few plants look alike. Choose the one that matches yours.';
    case 'none':
      return "We're not sure what this is.";
  }
}

/**
 * /scan/result: the three result screens from Figma. Each history entry
 * points to its scan, so Back and Forward work; without one (a reload, a
 * typed address) the camera opens instead.
 */
export function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const outcome = findScan(location.state);
  const photoUrl = usePhotoUrl(outcome?.photo);
  const [announcement, setAnnouncement] = useState('');
  const view = outcome ? resultView(outcome, params) : undefined;
  const mushroomMode = outcome?.mode === 'mushroom';
  const diagnoseMode = outcome?.mode === 'diagnose';
  const message = !outcome
    ? ''
    : mushroomMode
      ? mushroomSummary(outcome)
      : diagnoseMode
        ? diagnosisSummary(outcome)
        : view
          ? summary(view)
          : '';
  const firstView = useRef(true);

  // Say the result politely, a moment after the screen appears so screen
  // readers notice the change. When the view changes, also move focus to the
  // title: the route's own focus handling only runs when the path changes.
  useEffect(() => {
    if (firstView.current) firstView.current = false;
    else document.getElementById(HEADING_ID)?.focus();
    const timer = window.setTimeout(() => setAnnouncement(message), ANNOUNCE_DELAY);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!outcome || !view) return <Navigate to="/scan" replace />;

  const scanAnother = () =>
    navigate(outcome.mode === 'mushroom' || diagnoseMode ? `/scan?mode=${outcome.mode}` : '/scan');

  if (diagnoseMode) {
    return (
      <main className={styles.page}>
        <ScreenHeader title="Plant Diagnose" onBack={() => navigate(-1)} headingId={HEADING_ID} />
        <p className="visually-hidden" role="status">
          {announcement}
        </p>
        <DiagnosisResultView
          diagnosis={diagnose(outcome.predictions)}
          photoUrl={photoUrl}
          tip={photoTip(outcome.quality)}
          onScanAnother={scanAnother}
        />
      </main>
    );
  }

  if (mushroomMode) {
    const answer = mushroomAnswer(outcome);
    return (
      <main className={styles.page}>
        <ScreenHeader
          title={answer ? 'Scan Result' : 'Result'}
          onBack={() => navigate(-1)}
          headingId={HEADING_ID}
        />
        <p className="visually-hidden" role="status">
          {announcement}
        </p>
        <MushroomResultView
          prediction={answer}
          photoUrl={photoUrl}
          tip={photoTip(outcome.quality)}
          onScanAnother={scanAnother}
        />
      </main>
    );
  }

  const explore = () => navigate('/categories');
  const showMatches =
    outcome.predictions.length > 1
      ? () => navigate('?view=matches', { state: location.state })
      : undefined;

  return (
    <main className={styles.page}>
      <ScreenHeader title={titles[view.kind]} onBack={() => navigate(-1)} headingId={HEADING_ID} />
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
      {(outcome.photoCount ?? 1) > 1 && (
        <p className={styles.basis}>
          <Icon name="image" size="sm" />
          Based on {outcome.photoCount} photos of the same plant
        </p>
      )}
      {view.kind === 'match' && (
        <MatchView
          prediction={view.prediction}
          photoUrl={photoUrl}
          photo={outcome.photo}
          tip={photoTip(outcome.quality, view.prediction.score)}
          onShowMatches={showMatches}
          onScanAnother={scanAnother}
        />
      )}
      {view.kind === 'matches' && (
        <MatchesView
          outcome={outcome}
          scanRef={location.state}
          tip={photoTip(outcome.quality)}
          onScanAnother={scanAnother}
          onExplore={explore}
        />
      )}
      {view.kind === 'none' && (
        <NoMatchView
          predictions={outcome.predictions}
          tip={photoTip(outcome.quality)}
          onScanAnother={scanAnother}
          onExplore={explore}
        />
      )}
    </main>
  );
}

import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import { IconButton } from '@/design-system/components/IconButton';
import { ScreenHeader } from '@/design-system/components/ScreenHeader';
import { Sheet } from '@/design-system/components/Sheet';
import { lightStatusBar } from '@/app/stage/phoneFrame';
import { lightLabel, plants } from '@/data/plants';
import type { LightLevel } from '@/data/plants';
import { useCamera } from '@/features/scan/useCamera';
import type { CameraStatus } from '@/features/scan/useCamera';
import { figmaImage } from '@/lib/images';
import { LIGHT_LEVELS } from '@/lib/light';
import { useLightReading } from './useLightReading';
import type { BrightnessReader } from './useLightReading';
import styles from './LightMeter.module.css';

/** What each level means where a plant stands, in plain words. */
const MEANING: Record<LightLevel, string> = {
  low: 'Dim: a spot far from windows. Few plants grow well here for long.',
  medium: 'Some light: a few meters from a window, or a north-facing one.',
  'bright-indirect': 'Bright, without sun on the leaves: near a window with a sheer curtain.',
  direct: 'Direct sun: rays fall on this spot for part of the day.',
};

const MESSAGES: Partial<Record<CameraStatus, { body: string; action?: string }>> = {
  idle: {
    body: 'Hold your phone where the plant’s leaves are, facing the window. The camera only reads how bright the picture is; nothing is saved.',
    action: 'Turn on camera',
  },
  starting: { body: 'Starting the camera… If your browser asks, allow it.' },
  denied: {
    body: 'Camera access isn’t allowed. You can allow it in your browser’s site settings, or check the light by eye with the info button.',
    action: 'Try again',
  },
  unavailable: {
    body: 'This device has no camera the app can use. You can check the light by eye with the info button.',
  },
  error: {
    body: 'The camera didn’t start. Try again, or check the light by eye with the info button.',
    action: 'Try again',
  },
};

type LightMeterPageProps = {
  /** For tests: what reads the picture. */
  read?: BrightnessReader;
  mediaDevices?: MediaDevices;
};

/**
 * Light meter (`Light_meter_light`, `Light_meter_nolight`): a live,
 * rough reading of the light from the camera, the plants that like it, and
 * a way to judge it by eye when there is no camera (the info button). Laid out
 * as in the frame: a dark leaf photo with one big ring.
 */
export function LightMeterPage({ read, mediaDevices }: LightMeterPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, videoRef, start } = useCamera(mediaDevices ? { mediaDevices } : {});
  const live = status === 'live';
  const level = useLightReading(videoRef, live, read);
  const announced = useAnnouncedLevel(level);
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));
  const message = MESSAGES[status];
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className={styles.screen} {...lightStatusBar}>
      <img src={figmaImage('home/daily-tips')} alt="" className={styles.backdrop} />
      <ScreenHeader
        title="Light Meter"
        onBack={goBack}
        action={
          <IconButton
            icon="info"
            iconSize="row"
            label="Check the light by eye"
            aria-haspopup="dialog"
            onClick={() => setHelpOpen(true)}
          />
        }
      />
      <p className={styles.lead}>
        Position your phone in the spot where you wish to set the plant.
      </p>

      <div className={styles.ring} data-level={live ? level : undefined}>
        <video
          ref={videoRef}
          className={styles.video}
          hidden={!live}
          muted
          playsInline
          aria-hidden="true"
        />
        <div className={styles.inside}>
          <Icon name="light" size="tool" />
          {live ? (
            <h2 className={styles.level}>{level ? lightLabel[level] : 'Measuring…'}</h2>
          ) : (
            message && (
              <>
                <p>{message.body}</p>
                {message.action && (
                  <Button size="small" onClick={() => void start()}>
                    {message.action}
                  </Button>
                )}
              </>
            )
          )}
        </div>
      </div>

      <p className="visually-hidden" role="status">
        {announced && `${lightLabel[announced]}.`}
      </p>

      {live && (
        <div className={styles.reading}>
          <ol className={styles.meter} aria-label="Light level, dim to bright">
            {LIGHT_LEVELS.map((step) => (
              <li
                key={step}
                className={styles.segment}
                data-on={
                  level && LIGHT_LEVELS.indexOf(step) <= LIGHT_LEVELS.indexOf(level)
                    ? ''
                    : undefined
                }
                aria-current={step === level ? 'true' : undefined}
              >
                <span className="visually-hidden">{lightLabel[step]}</span>
              </li>
            ))}
          </ol>
          {level && <p>{MEANING[level]}</p>}
          {level && <SuitedPlants level={level} />}
        </div>
      )}

      <p className={styles.note}>
        A rough guide: phone cameras adjust to the light, so compare spots in the same room rather
        than trusting one reading.
      </p>

      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} title="Check the light by eye">
        <div className={styles.byEye}>
          <p>Hold your hand a hand’s width above the spot at midday and look at its shadow:</p>
          <ul>
            <li>Sharp, dark shadow: direct sun.</li>
            <li>Soft shadow with a clear outline: bright, indirect light.</li>
            <li>Faint, blurry shadow: medium light.</li>
            <li>Hardly any shadow: low light.</li>
          </ul>
        </div>
      </Sheet>
    </div>
  );
}

/** A few plants whose light need matches the reading. */
function SuitedPlants({ level }: { level: LightLevel }) {
  const suited = plants.filter((plant) => plant.light.level === level).slice(0, 3);
  if (suited.length === 0) return null;
  return (
    <p className={styles.suited}>
      Plants that like this:{' '}
      {suited.map((plant, index) => (
        <span key={plant.id}>
          {index > 0 && ', '}
          <Link to={`/plants/${plant.id}`} className={styles.link}>
            {plant.commonName}
          </Link>
        </span>
      ))}
      .
    </p>
  );
}

/** The level to announce: only when it has stayed the same for a moment, so screen readers aren't flooded. */
function useAnnouncedLevel(level: LightLevel | undefined): LightLevel | undefined {
  const [announced, setAnnounced] = useState<LightLevel>();
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(level), 1500);
    return () => window.clearTimeout(timer);
  }, [level]);
  return announced;
}

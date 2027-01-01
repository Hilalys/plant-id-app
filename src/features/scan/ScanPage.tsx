import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { lightStatusBar } from '@/app/stage/phoneFrame';
import { Button } from '@/design-system/components/Button';
import { Card } from '@/design-system/components/Card';
import { Icon } from '@/design-system/components/Icon';
import { IconButton } from '@/design-system/components/IconButton';
import { captureFrame as defaultCaptureFrame, savePhoto } from '@/lib/camera';
import { getPreferences } from '@/lib/preferences';
import { MAX_PHOTOS, modelStatuses } from '@/lib/model';
import type { ModelKind, ModelStatusSource } from '@/lib/model';
import { identificationAnnouncement, resultCardText } from './identificationText';
import { PhotoPanel } from './PhotoPanel';
import { ResultCard } from './ResultCard';
import type { ScanOutcome } from './result/scanOutcome';
import { saveScan } from './result/scanStore';
import { rememberScan } from '@/features/history/scanHistory';
import type { ScanRef } from './result/scanStore';
import { ScanningView } from './ScanningView';
import { PhotoTray } from './PhotoTray';
import type { TrayPhoto } from './PhotoTray';
import { ScanModes } from './ScanModes';
import { findMode } from './scanModeList';
import type { ScanMode } from './scanModeList';
import { cameraMessage } from './cameraMessages';
import { useCamera } from './useCamera';
import type { UseCameraOptions } from './useCamera';
import { identifyOnDevice, useIdentification } from './useIdentification';
import type { Identify } from './useIdentification';
import styles from './ScanPage.module.css';

export type ScanPageProps = UseCameraOptions & {
  /** Injected in tests; the app uses the canvas capture from lib/camera. */
  captureFrame?: (video: HTMLVideoElement) => Promise<Blob>;
  /** Injected in tests; the app runs the on-device models in a Web Worker. */
  identify?: Identify;
  /** Injected in tests; the app follows the worker's loading of each model. */
  models?: (kind: ModelKind) => ModelStatusSource;
  /** Injected in tests; the app asks the browser. */
  isOnline?: () => boolean;
};

type Photo = { url: string; blobs: readonly Blob[]; fromCamera: boolean };
type LastScan = { outcome: ScanOutcome; ref: ScanRef; photoUrl: string };

const appModels = (kind: ModelKind) => modelStatuses[kind];

/**
 * Scan_identify_plant and Scan_identify_plant_disable: the live camera with
 * the scan frame, photo upload as an equal way in, the light
 * where the camera has one, and the mode switch. The tab bar is hidden here,
 * as in Figma; Back leaves the screen. The mode (?mode=) picks the model:
 * Multiple collects up to three photos first (Scan_multiple_plant).
 */
export function ScanPage({
  captureFrame = defaultCaptureFrame,
  identify = identifyOnDevice,
  models = appModels,
  isOnline,
  ...cameraOptions
}: ScanPageProps) {
  const camera = useCamera(cameraOptions);
  const identification = useIdentification(identify, isOnline);
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const mode = findMode(params.get('mode'));
  const model = models(mode.model);
  const modelState = useSyncExternalStore(model.subscribe, model.getSnapshot);
  const { status, videoRef, start, stop } = camera;
  const [tray, setTray] = useState<TrayPhoto[]>([]);
  const trayRef = useRef(tray);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [lastScan, setLastScan] = useState<LastScan | null>(null);
  const resultLink = useRef<HTMLAnchorElement>(null);
  const [note, setNote] = useState('');
  /** Tray changes, for screen readers only: the tray shows its own count. */
  const [trayNote, setTrayNote] = useState('');
  const [captureError, setCaptureError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const shutter = useRef<HTMLButtonElement>(null);
  const photoHeading = useRef<HTMLHeadingElement>(null);
  const refocusShutter = useRef(false);

  // Start loading this mode's model now, so the first photo waits less.
  useEffect(() => model.prepare(), [model]);

  // Free the tray's photos when the screen closes (the ref follows the latest tray).
  useEffect(() => {
    trayRef.current = tray;
  }, [tray]);
  useEffect(() => () => trayRef.current.forEach((item) => URL.revokeObjectURL(item.url)), []);

  // Free the photo's memory when it's replaced or the screen closes.
  useEffect(() => () => (photo ? URL.revokeObjectURL(photo.url) : undefined), [photo]);

  useEffect(
    () => () => (lastScan ? URL.revokeObjectURL(lastScan.photoUrl) : undefined),
    [lastScan],
  );

  // The shutter or file picker goes away with the photo; put focus on what replaces it.
  useEffect(() => {
    if (photo) photoHeading.current?.focus();
  }, [photo]);

  // A finished scan comes back to the camera with its result card: focus it.
  useEffect(() => {
    if (lastScan) resultLink.current?.focus();
  }, [lastScan]);

  // After a cancelled scan or "next photo", focus the shutter once the camera is on, or
  // the photo picker when there's no camera to come back to.
  useEffect(() => {
    if (!refocusShutter.current || photo || status === 'starting') return;
    refocusShutter.current = false;
    if (status === 'live') shutter.current?.focus();
    else fileInput.current?.focus();
  }, [photo, status]);

  function goBack() {
    // Opened directly (no history in the app): Back goes Home instead of leaving.
    if (location.key === 'default') navigate('/');
    else navigate(-1);
  }

  function clearTray() {
    tray.forEach((item) => URL.revokeObjectURL(item.url));
    setTray([]);
  }

  function addToTray(blob: Blob) {
    if (tray.length >= MAX_PHOTOS) return;
    setCaptureError('');
    setLastScan(null);
    setTray([...tray, { url: URL.createObjectURL(blob), blob }]);
    setTrayNote(`Photo ${tray.length + 1} of ${MAX_PHOTOS} added.`);
  }

  function removeFromTray(index: number) {
    const item = tray[index];
    if (item) URL.revokeObjectURL(item.url);
    setTray(tray.filter((_, i) => i !== index));
    setTrayNote(`Photo ${index + 1} removed.`);
  }

  function chooseMode(next: ScanMode) {
    if (next.id === mode.id) return;
    if (mode.id === 'multiple') clearTray();
    setNote('');
    setTrayNote('');
    setLastScan(null);
    setParams(next.id === 'identify' ? {} : { mode: next.id }, { replace: true });
  }

  async function showPhotos(blobs: readonly Blob[], fromCamera: boolean) {
    const first = blobs[0];
    if (!first) return;
    stop();
    setCaptureError('');
    setNote('');
    setTrayNote('');
    setLastScan(null);
    setPhoto({ url: URL.createObjectURL(first), blobs, fromCamera });
    const scanMode = mode.id;
    const result = await identification.run(blobs, scanMode);
    if (result?.status !== 'done') return; // Failed: the photo card offers "Try again".
    if (scanMode === 'multiple') clearTray();

    // Back to the camera, with the result card over it (Figma), ready for the next plant.
    const { predictions, confident, quality } = result;
    const outcome = {
      photo: first,
      mode: scanMode,
      photoCount: blobs.length,
      predictions,
      confident,
      quality,
    };
    setLastScan({ outcome, ref: saveScan(outcome), photoUrl: URL.createObjectURL(first) });
    void rememberScan(outcome);
    // Settings › Autosave Photos to Album: camera photos only; uploads are already saved.
    if (fromCamera && getPreferences().autosavePhotos) savePhoto(first);
    identification.reset();
    setPhoto(null);
    if (fromCamera) void start();
    else stop('idle');
  }

  /** The shutter under a result whose camera is off: put the result away and start the camera. */
  function startNextScan() {
    refocusShutter.current = true;
    setLastScan(null);
    void start();
  }

  async function takePhoto() {
    const video = videoRef.current;
    if (!video) return;
    try {
      const blob = await captureFrame(video);
      if (mode.id === 'multiple') addToTray(blob);
      else void showPhotos([blob], true);
    } catch {
      setCaptureError("The photo didn't work. Hold still for a moment and try again.");
    }
  }

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // Choosing the same file again still triggers a change.
    if (!file) return;
    if (mode.id === 'multiple') addToTray(file);
    else void showPhotos([file], false);
  }

  function takeAnother() {
    const resumeCamera = photo?.fromCamera ?? false;
    identification.reset();
    setPhoto(null);
    if (resumeCamera) void start();
    else stop('idle');
  }

  function cancelScan() {
    refocusShutter.current = true;
    takeAnother();
    setNote('Scan cancelled.');
  }

  function identifyTray() {
    void showPhotos(
      tray.map((item) => item.blob),
      status === 'live',
    );
  }

  const live = status === 'live';
  const trayFull = mode.id === 'multiple' && tray.length >= MAX_PHOTOS;
  const message = photo || lastScan ? null : cameraMessage(status, mode.subject);
  const lastText = lastScan ? resultCardText(lastScan.outcome) : undefined;
  const scanning = photo !== null && identification.state.status === 'working';
  const announcement = photo
    ? scanning && modelState.state === 'loading'
      ? `Getting the ${mode.subject} identifier ready. This happens once.`
      : identificationAnnouncement(identification.state)
    : lastText
      ? `${lastText.title}. ${lastText.detail}.`
      : (message?.title ?? '');

  return (
    <div className={styles.screen} {...lightStatusBar}>
      <video
        ref={videoRef}
        className={styles.video}
        hidden={!live}
        muted
        playsInline
        aria-hidden="true"
      />

      {/* The camera is off or still starting: the result stays over the photo it's about. */}
      {lastScan && !live && <img src={lastScan.photoUrl} alt="" className={styles.video} />}

      <main className={styles.layout}>
        <h1 className="visually-hidden">{mode.heading}</h1>
        <p className="visually-hidden" role="status">
          {(!photo && trayNote) || announcement}
        </p>

        <header className={styles.top}>
          <IconButton icon="back" label="Back" className={styles.control} onClick={goBack} />
          {live && camera.torchSupported && (
            <IconButton
              icon={camera.torchOn ? 'flash' : 'flash-off'}
              label="Flash"
              pressed={camera.torchOn}
              className={`${styles.control} ${styles.flash}`}
              onClick={() => void camera.toggleTorch()}
            />
          )}
          <Link to="/history" className={styles.history}>
            <Icon name="history" />
            History
          </Link>
        </header>

        <div className={styles.viewport}>
          {photo && !scanning && (
            <PhotoPanel
              photoUrl={photo.url}
              identification={identification.state}
              headingRef={photoHeading}
              onTakeAnother={takeAnother}
              onRetry={() => void showPhotos(photo.blobs, photo.fromCamera)}
            />
          )}

          {!photo && (live || lastScan) && (
            <div
              className={lastScan ? `${styles.frame} ${styles.frameResult}` : styles.frame}
              aria-hidden="true"
            />
          )}

          {message && (
            <Card className={styles.panel}>
              <h2 className={styles.panelTitle}>{message.title}</h2>
              <p className={styles.panelBody}>{message.body}</p>
              <div className={styles.panelActions}>
                {message.action && (
                  // With photos waiting in the tray, "Identify" is the main action.
                  <Button
                    size="small"
                    icon="camera"
                    variant={tray.length > 0 ? 'secondary' : 'primary'}
                    onClick={() => void start()}
                  >
                    {message.action}
                  </Button>
                )}
                <Button
                  variant={message.action ? 'secondary' : 'primary'}
                  size="small"
                  icon="image"
                  onClick={() => fileInput.current?.click()}
                >
                  Choose a photo
                </Button>
              </div>
            </Card>
          )}
        </div>

        <div className={styles.bottom}>
          <p className={styles.note} role="status">
            {captureError || note}
          </p>
          {lastScan && (
            <ResultCard outcome={lastScan.outcome} scanRef={lastScan.ref} linkRef={resultLink} />
          )}
          {mode.id === 'multiple' && !lastScan && (
            <PhotoTray
              photos={tray}
              onRemove={removeFromTray}
              onAdd={() => fileInput.current?.click()}
              onIdentify={identifyTray}
            />
          )}
          {mode.hint && !lastScan && mode.id !== 'multiple' && (
            <p className={styles.hint}>{mode.hint}</p>
          )}
          <ScanModes selected={mode.id} onSelect={chooseMode} />
          <div className={styles.controls}>
            <label className={styles.upload}>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="visually-hidden"
                onChange={choosePhoto}
              />
              <Icon name="image" />
              <span className="visually-hidden">Choose a photo from this device</span>
            </label>
            <button
              ref={shutter}
              type="button"
              className={styles.shutter}
              disabled={lastScan ? status === 'starting' : !live || trayFull}
              onClick={() => (lastScan && !live ? startNextScan() : void takePhoto())}
            >
              <span className="visually-hidden">Take photo</span>
            </button>
            <span className={styles.balance} aria-hidden="true" />
          </div>
        </div>
        {scanning && (
          <ScanningView
            photoUrl={photo.url}
            headingRef={photoHeading}
            model={modelState}
            subject={mode.subject}
            onCancel={cancelScan}
          />
        )}
      </main>
    </div>
  );
}

/**
 * Camera helpers for the scan screen, free of React so they can be tested on
 * their own. Everything stays on the device: frames go from the camera to a
 * canvas to a Blob in memory, never to a server.
 */

/** Why the camera isn't showing a picture. */
export type CameraProblem = 'denied' | 'unavailable' | 'error';

/** The back camera when there is one; the browser picks the size. */
export const cameraConstraints: MediaStreamConstraints = {
  audio: false,
  video: { facingMode: { ideal: 'environment' } },
};

/** True when this browser can ask for a camera at all (secure page, API present). */
export function canUseCamera(mediaDevices: MediaDevices | undefined = navigator.mediaDevices) {
  return typeof mediaDevices?.getUserMedia === 'function';
}

/**
 * Sorts a getUserMedia failure into what the person can do about it:
 * - denied: they (or a setting) said no; they can allow it in the browser.
 * - unavailable: no camera, or another app is using it.
 * - error: anything else; trying again may help.
 */
export function classifyCameraError(error: unknown): CameraProblem {
  const name = error instanceof Error || error instanceof DOMException ? error.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
    case 'PermissionDeniedError':
      return 'denied';
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'NotReadableError':
    case 'OverconstrainedError':
      return 'unavailable';
    default:
      return 'error';
  }
}

/**
 * Whether the camera permission was already granted, so the screen can start
 * the camera without asking first. Unknown (no Permissions API, or the browser
 * doesn't know the "camera" name) counts as not granted.
 */
export async function cameraAlreadyAllowed(
  permissions: Permissions | undefined = navigator.permissions,
): Promise<boolean> {
  try {
    const status = await permissions?.query({ name: 'camera' as PermissionName });
    return status?.state === 'granted';
  } catch {
    return false;
  }
}

type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };

/** True when the track's camera has a light the page can switch (most Android phones). */
export function supportsTorch(track: MediaStreamTrack | undefined): boolean {
  if (!track || typeof track.getCapabilities !== 'function') return false;
  const capabilities: TorchCapabilities = track.getCapabilities();
  return capabilities.torch === true;
}

/** Turns the camera light on or off. Resolves false if the camera refused. */
export async function setTorch(track: MediaStreamTrack, on: boolean): Promise<boolean> {
  try {
    await track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

export function stopStream(stream: MediaStream | null | undefined) {
  stream?.getTracks().forEach((track) => track.stop());
}

/** Takes the current video frame as a JPEG, at the camera's own resolution. */
export function captureFrame(video: HTMLVideoElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context || canvas.width === 0 || canvas.height === 0) {
      reject(new Error('The camera has no picture yet.'));
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The photo could not be saved.'))),
      'image/jpeg',
      0.92,
    );
  });
}

/** Longest side of a Scan History photo, in px: enough for a list row on a sharp screen. */
export const THUMBNAIL_SIZE = 240;

/**
 * A small square copy of a photo for Scan History, cropped from the center
 * like the list row shows it. Resolves undefined where the browser can't
 * draw it; history then shows an icon instead.
 */
export async function makeThumbnail(photo: Blob, size = THUMBNAIL_SIZE): Promise<Blob | undefined> {
  try {
    const bitmap = await createImageBitmap(photo, { imageOrientation: 'from-image' });
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(size, side);
    canvas.height = canvas.width;
    const context = canvas.getContext('2d');
    if (!context || side === 0) return undefined;
    context.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    bitmap.close();
    return await new Promise<Blob | undefined>((resolve) =>
      canvas.toBlob((blob) => resolve(blob ?? undefined), 'image/jpeg', 0.8),
    );
  } catch {
    return undefined;
  }
}

/**
 * Saves a photo to the device: the browser's download, which phones put in
 * Files or the photo library (Settings › Autosave Photos to Album).
 */
export function savePhoto(photo: Blob, when = new Date(), doc: Document = document): void {
  const url = URL.createObjectURL(photo);
  const link = doc.createElement('a');
  const stamp = when.toISOString().slice(0, 19).replace(/[T:]/g, '-');
  link.href = url;
  link.download = `plant-id-${stamp}.jpg`;
  link.hidden = true;
  doc.body.append(link);
  link.click();
  link.remove();
  // Give the download a moment to start before the photo is let go.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

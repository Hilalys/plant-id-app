import type { CameraStatus } from './useCamera';

export type CameraMessage = {
  title: string;
  body: string;
  /** Label of the button that (re)starts the camera; none when that can't help. */
  action?: string;
};

/**
 * What the scan screen says when there is no live picture. Every state offers
 * "Choose a photo", so the camera is never the only way in.
 * The first one also says where photos go.
 */
export const cameraMessages: Record<CameraStatus, CameraMessage | null> = {
  idle: {
    title: 'Point your camera at a plant',
    body: 'Photos stay on this device. Nothing is uploaded.',
    action: 'Turn on camera',
  },
  starting: {
    title: 'Starting the camera…',
    body: 'If your browser asks, allow the camera to scan plants.',
  },
  live: null,
  off: null,
  denied: {
    title: 'The camera is off',
    body: "Camera access isn't allowed for this app. You can allow it in your browser's site settings, or choose a photo instead.",
    action: 'Try again',
  },
  unavailable: {
    title: 'No camera available',
    body: 'This device has no camera the app can use, or another app is using it. You can choose a photo instead.',
  },
  error: {
    title: "The camera didn't start",
    body: 'Something went wrong while starting the camera. Try again, or choose a photo instead.',
    action: 'Try again',
  },
};

/** The message for this status, naming what the mode scans ("a mushroom"). */
export function cameraMessage(status: CameraStatus, subject: string): CameraMessage | null {
  const message = cameraMessages[status];
  return message && status === 'idle'
    ? { ...message, title: `Point your camera at a ${subject}` }
    : message;
}

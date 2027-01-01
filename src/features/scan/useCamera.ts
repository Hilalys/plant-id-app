import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cameraAlreadyAllowed,
  cameraConstraints,
  canUseCamera,
  classifyCameraError,
  setTorch,
  stopStream,
  supportsTorch,
} from '@/lib/camera';
import type { CameraProblem } from '@/lib/camera';

/**
 * idle: not asked yet (the screen explains first). starting: waiting for the
 * browser or the person. live: the picture is showing. off: stopped on purpose
 * (a photo was taken or chosen). The rest say why there is no picture.
 */
export type CameraStatus = 'idle' | 'starting' | 'live' | 'off' | CameraProblem;

export type UseCameraOptions = {
  mediaDevices?: MediaDevices | undefined;
  permissions?: Permissions | undefined;
};

/**
 * Owns the camera stream for the scan screen: asks for it, shows it in the
 * video element, switches the light, and always stops it when the screen goes
 * away so the camera indicator turns off.
 */
export function useCamera({
  mediaDevices = navigator.mediaDevices,
  permissions = navigator.permissions,
}: UseCameraOptions = {}) {
  const supported = canUseCamera(mediaDevices);
  const [status, setStatus] = useState<CameraStatus>(supported ? 'idle' : 'unavailable');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Bumped on stop and unmount, so a slow getUserMedia can't revive a closed screen.
  const attempt = useRef(0);

  const stop = useCallback(
    (next: CameraStatus = 'off') => {
      attempt.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setTorchSupported(false);
      setTorchOn(false);
      // Without a camera, "back to the start" still means "no camera".
      setStatus(next === 'idle' && !supported ? 'unavailable' : next);
    },
    [supported],
  );

  const start = useCallback(async () => {
    if (!mediaDevices || !supported) {
      setStatus('unavailable');
      return;
    }
    const current = ++attempt.current;
    setStatus('starting');
    try {
      const stream = await mediaDevices.getUserMedia(cameraConstraints);
      if (current !== attempt.current) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        // Autoplay is allowed for muted video; a refusal here still leaves a frame.
        await video.play?.()?.catch(() => undefined);
      }
      setTorchSupported(supportsTorch(stream.getVideoTracks()[0]));
      setStatus('live');
    } catch (error) {
      if (current === attempt.current) setStatus(classifyCameraError(error));
    }
  }, [mediaDevices, supported]);

  const toggleTorch = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    if (await setTorch(track, next)) setTorchOn(next);
  }, [torchOn]);

  // Start right away only if the person already allowed the camera earlier;
  // otherwise the screen explains first and they choose.
  useEffect(() => {
    if (!supported) return;
    let cancelled = false;
    void cameraAlreadyAllowed(permissions).then((allowed) => {
      if (allowed && !cancelled) void start();
    });
    return () => {
      cancelled = true;
    };
  }, [permissions, start, supported]);

  useEffect(
    () => () => {
      attempt.current += 1;
      stopStream(streamRef.current);
      streamRef.current = null;
    },
    [],
  );

  return { status, videoRef, start, stop, torchSupported, torchOn, toggleTorch };
}

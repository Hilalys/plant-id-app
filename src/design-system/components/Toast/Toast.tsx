import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { FocusEvent, PointerEvent } from 'react';
import { Button } from '@/design-system/components/Button';
import { Icon } from '@/design-system/components/Icon';
import styles from './Toast.module.css';

/** How long a message stays, in milliseconds (Hilal's 5 to 10 seconds). */
export const TOAST_DURATION = 8000;

export type ToastProps = {
  /** What just happened ("Monstera removed from your Garden."). Nothing shows when empty. */
  message: string;
  /** Something didn't work: a warning icon goes before the message. */
  problem?: boolean;
  /** One action, usually "Undo". */
  actionLabel?: string;
  onAction?: () => void;
  /** The time is up, or Escape was pressed. Clear the message here. */
  onDismiss: () => void;
  /** Move focus to the action when a message appears (the control that was used is gone). */
  focusAction?: boolean;
};

/**
 * A short message at the bottom of the screen, in reach of a thumb and above
 * the tab bar where there is one. Announced politely. It closes by itself
 * after 8 seconds; the time stops while a pointer or the keyboard is on it,
 * so nobody runs out of time to undo (WCAG 2.2.1).
 */
export function Toast({ message, ...rest }: ToastProps) {
  return (
    <div className={styles.region} role="status">
      {message && <ToastCard key={message} message={message} {...rest} />}
    </div>
  );
}

/** One message at a time: a new one closes the one another part of the screen still shows. */
let closeOpenToast: (() => void) | undefined;

function ToastCard({
  message,
  problem = false,
  actionLabel,
  onAction,
  onDismiss,
  focusAction = false,
}: ToastProps) {
  const actionRef = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    const close = () => dismiss();
    closeOpenToast?.();
    closeOpenToast = close;
    return () => {
      if (closeOpenToast === close) closeOpenToast = undefined;
    };
  }, []);

  useEffect(() => {
    if (focusAction) actionRef.current?.focus();
  }, [focusAction]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => dismiss(), TOAST_DURATION);
    return () => window.clearTimeout(timer);
  }, [paused]);

  // Only keyboard focus stops the time: after a tap, focus lands here too.
  function handleFocus(event: FocusEvent) {
    setFocused(event.target.matches(':focus-visible'));
  }

  // Only a moving mouse: the message may appear under one that just rests there.
  function handlePointerMove(event: PointerEvent) {
    const moved = event.movementX !== 0 || event.movementY !== 0;
    if (event.pointerType === 'mouse' && moved) setHovered(true);
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- it only watches the button inside, which handles keys itself
    <div
      className={styles.toast}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setHovered(false)}
      onFocus={handleFocus}
      onBlur={() => setFocused(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onDismiss();
      }}
    >
      {problem && <Icon name="warning" size="row" className={styles.problemIcon} />}
      <p className={styles.message}>{message}</p>
      {actionLabel && onAction && (
        <Button ref={actionRef} variant="text" size="small" icon="undo" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

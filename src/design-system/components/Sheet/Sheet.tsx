import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode, Ref } from 'react';
import { IconButton } from '@/design-system/components/IconButton';
import styles from './Sheet.module.css';

/** How far (px) the sheet must be pulled down before letting go closes it. */
export const SWIPE_CLOSE_DISTANCE = 96;

export type SheetProps = {
  open: boolean;
  /** Called on Close, Escape, a tap outside the sheet or a swipe down. */
  onClose: () => void;
  /** Heading of the sheet; also its accessible name. */
  title: string;
  /** Hide the title visually when the content already says it; it still names the sheet. */
  hideTitle?: boolean;
  /** A Back button before the title, for a sheet with steps. */
  onBack?: (() => void) | undefined;
  /** A picture half above the sheet's top edge, as on the Water calculator's result. */
  art?: ReactNode;
  /**
   * Buttons kept in place at the bottom. The sheet then has one height for
   * every step (the Water calculator frames) and only its middle scrolls.
   */
  footer?: ReactNode;
  /** The heading, so a screen can move focus to it when its content changes. */
  titleRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
};

/**
 * Bottom sheet from the Garden and Water calculator frames. A native modal
 * <dialog>: focus moves in and stays in, Escape closes, and focus returns to
 * the control that opened it. The grabber line at the top can be pulled down
 * to close it, as on phones; Close and Escape do the same without a gesture.
 */
export function Sheet({
  open,
  onClose,
  title,
  hideTitle = false,
  onBack,
  art,
  footer,
  titleRef,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const drag = useRef<{ startY: number } | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // A tap on the backdrop lands on the <dialog> itself, not its content.
  // Pointer-only extra: keyboard users have Escape and the Close button.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    dialog.addEventListener('click', closeOnBackdrop);
    return () => dialog.removeEventListener('click', closeOnBackdrop);
  }, [onClose]);

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    // Buttons in the header keep their own taps.
    if (event.target instanceof Element && event.target.closest('button')) return;
    drag.current = { startY: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current) setOffset(Math.max(0, event.clientY - drag.current.startY));
  }

  function endDrag() {
    if (!drag.current) return;
    drag.current = null;
    const pulled = offset;
    setOffset(0);
    if (pulled >= SWIPE_CLOSE_DISTANCE) onClose();
  }

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={titleId}
      style={offset ? { translate: `0 ${offset}px` } : undefined}
      data-dragging={offset ? '' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {open && (
        <div
          className={[styles.content, footer && styles.steady, art && styles.withArt]
            .filter(Boolean)
            .join(' ')}
        >
          <div
            className={styles.dragArea}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <span className={styles.grabber} aria-hidden="true" />
            <div className={styles.header}>
              {onBack && (
                <IconButton
                  icon="back"
                  label="Back"
                  className={styles.back}
                  onClick={onBack}
                  data-sheet-back=""
                />
              )}
              <h2
                id={titleId}
                ref={titleRef}
                className={hideTitle ? 'visually-hidden' : styles.title}
                tabIndex={-1}
              >
                {title}
              </h2>
              <IconButton icon="close" label="Close" className={styles.close} onClick={onClose} />
            </div>
          </div>
          {footer ? <div className={styles.body}>{children}</div> : children}
          {footer}
        </div>
      )}
      {open && art && <div className={styles.art}>{art}</div>}
    </dialog>
  );
}

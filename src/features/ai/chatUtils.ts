/** A unique id for a chat or a message. */
export function newChatId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

const DAY = 86_400_000;

/** "Today", "Yesterday", "3 days ago", then the date, as in the History frame. */
export function dayLabel(time: number, now: number): string {
  const start = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((start(now) - start(time)) / DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(time);
}

/** The time now, for stamping messages (in event handlers, never during render). */
export function currentTime(): number {
  return Date.now();
}

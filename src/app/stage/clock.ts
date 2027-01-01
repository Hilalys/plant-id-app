import { useEffect, useState } from 'react';

const MINUTE = 60_000;

/** The time as a phone's status bar shows it, "9:41": no AM or PM. */
export function clockText(date: Date, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' })
    .formatToParts(date)
    .filter(({ type }) => type === 'hour' || type === 'minute')
    .map(({ value }) => value)
    .join(':');
}

/** The device's time, updated as each minute starts. */
export function useClock(): string {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setTimeout(() => setNow(new Date()), MINUTE - (now.getTime() % MINUTE));
    return () => window.clearTimeout(timer);
  }, [now]);

  return clockText(now);
}

import type { IconName } from '@/design-system/components/Icon';

/** A link row on Settings, with words that search finds it by. */
export type SettingsLink = {
  readonly to: string;
  readonly label: string;
  readonly icon: IconName;
  /** Shown on the right, before the chevron ("English"). */
  readonly value?: string;
  readonly keywords?: string;
};

export const supportLinks: readonly SettingsLink[] = [
  { to: '/settings/tell-friends', label: 'Tell Friends', icon: 'share', keywords: 'invite share' },
  { to: '/settings/faq', label: 'FAQ', icon: 'help', keywords: 'questions help' },
  { to: '/settings/terms', label: 'Terms of Service', icon: 'document', keywords: 'legal' },
  { to: '/settings/privacy', label: 'Privacy Policy', icon: 'shield', keywords: 'data' },
];

/** True when a row's label or keywords contain every word of the search. */
export function matchesSearch(query: string, label: string, keywords = ''): boolean {
  const haystack = `${label} ${keywords}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/** The address of this app, without the screen part (#/settings/…). */
export function appLink(location: Location = window.location): string {
  return `${location.origin}${location.pathname}`;
}

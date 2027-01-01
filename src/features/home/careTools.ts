import type { IconName } from '@/design-system/components/Icon';

/** The three care tools, as on Home and the Garden's All tab. */
export const careTools: ReadonlyArray<{
  to: string;
  label: string;
  icon: IconName;
  /**
   * How far the icon moves right, in units of its 14×14 grid, so that all three
   * look equally far from the card's edge.
   */
  nudge?: number;
}> = [
  { to: '/reminders/new', label: 'Set reminder', icon: 'set-reminder' },
  // Its edge is only the tip of a thin ray, which looks further in than it is.
  { to: '/tools/light', label: 'Light meter', icon: 'light', nudge: 0.4 },
  // The drop is narrower than its box: two empty units on each side.
  { to: '/tools/water', label: 'Water calculator', icon: 'water', nudge: 2 },
];

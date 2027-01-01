import type { TabBarProps } from '@/design-system/components/TabBar';

/** Tab bar destinations: Home, Hub, Scan in the middle, Garden, AI Bot. */
export const tabItems: TabBarProps['items'] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/hub', label: 'Hub', icon: 'hub' },
  { to: '/garden', label: 'Garden', icon: 'garden' },
  { to: '/ai', label: 'AI Bot', icon: 'ai' },
];

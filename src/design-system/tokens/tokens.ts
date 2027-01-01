/**
 * Design tokens for Plant ID.
 *
 * Source: Figma "Neon Apps Trainee Docs" → V2 (screens) and Items (design-system pages).
 * Where the Figma file had two values for one role, or a value failed WCAG AA,
 * the accessible value is used.
 *
 * tokens.css mirrors these values as CSS custom properties. A test
 * (tokens.test.ts) fails if the two drift apart or if a text/background
 * pair drops below its required contrast ratio.
 */

/** Raw palette. Components should not use these directly; use `color` below. */
export const palette = {
  green800: '#1B5E20', // Pressed/hover state for green buttons (added; 7.5:1 with white).
  green50: '#E8F5E9', // Light green tint: hover and press on outlined buttons (added).
  green700: '#2E7D32', // "Main green" on the design-system page. Text- and button-safe.
  green600: '#1C9722', // Green used on screens. Large icons and decoration only.
  green400: '#42BB48', // "Secondary green". Decoration only (2.3:1 on light).
  orbLight: '#1EF028',
  orbMint: '#81E2AA',
  red700: '#C62828', // Text-safe warning red (added for accessibility).
  red50: '#FDECEA', // Light red tint behind the Hub's "Help" label (added).
  red600: '#E53935', // "Warning red". Icons and large shapes only.
  orange600: '#EF6C00', // Diagnose "Moderate" dot. Decoration only: a word always goes with it.
  amber500: '#F9A825', // Diagnose "Mild" dot. Decoration only: a word always goes with it.
  blue700: '#0277BD', // Water amounts (added; Figma's #0099FF is too light for text).
  ink: '#1E2021', // "text"
  gray600: '#6B6C6D', // Text-safe gray (replaces #8B8C8D for text).
  gray500: '#8B8C8D', // "Gray". Icons and borders that need 3:1.
  gray300: '#D0D0D0',
  gray200: '#E6E6E6', // "light gray"
  white: '#FDFDFD', // Cards and labels on green; just off pure white, per the design brief
  canvas: '#FCFCFC', // Page background: lighter than Figma's #F6F6F6
} as const;

/** Semantic roles. This is what components use. */
export const color = {
  bg: palette.canvas,
  surface: palette.white,
  text: palette.ink,
  textMuted: palette.gray600,
  primary: palette.green700,
  onPrimary: palette.white,
  primaryHover: palette.green800,
  primarySoft: palette.green50, // Outlined (secondary) button on hover and press
  accent: palette.green600,
  accentSoft: palette.green400,
  danger: palette.red700,
  onDanger: palette.white,
  dangerIcon: palette.red600,
  dangerSoft: palette.red50, // Hub "Help" label background
  severityMild: palette.amber500, // Severity dots, always next to their word
  severityModerate: palette.orange600,
  severitySevere: palette.red600,
  border: palette.gray200,
  chip: palette.gray200, // Info chip background (Plant Page)
  borderStrong: palette.gray500,
  iconMuted: palette.gray500,
  disabled: palette.gray300,
  disabledSurface: palette.gray200,
  onDisabled: palette.gray600,
  focus: palette.green700,
  camera: palette.ink, // Behind the live camera picture
  onCamera: palette.white, // Labels and icons on the camera screen
  water: palette.blue700, // The Water calculator's amount (Figma: #0099FF, 2.9:1; darkened)
  loader: palette.gray200, // Scanning dots
} as const;

/**
 * Translucent backing for controls over the live camera picture
 * (`--color-camera-scrim`). Even over a white photo the blend stays dark
 * enough for 4.5:1 text; tokens.test.ts checks the worst case.
 */
export const cameraScrim = { color: palette.ink, alpha: 0.72 } as const;

export type ColorRole = keyof typeof color;

/** Type scale from the Figma text styles (Poppins, line height 1.4, tracking 2%). */
export const font = {
  family: "'Poppins', system-ui, -apple-system, 'Segoe UI', sans-serif",
  lineHeight: 1.4,
  letterSpacing: '0.02em',
  weight: { regular: 400, medium: 500 },
  /** Sizes in px at the default 16px root; CSS uses rem so user text scaling works. */
  size: {
    display: 48,
    h1: 28,
    h2: 24,
    h4: 18,
    h5: 16,
    h6: 14,
    h7: 12,
    body: 16,
    bodySmall: 14,
    button: 16,
  },
} as const;

/** 4px spacing scale. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48 } as const;

export const radius = { md: 8, bar: 12, lg: 16, pill: 999 } as const;

/** Nested corners: inner radius ≥ outer radius × this (319 / 353 px at the 393 px frame). */
export const radiusNestedScale = 0.9;

export const borderWidth = { default: 1, strong: 2 } as const;

/** Layout grid from the Figma "Grid System" page: 4 columns, 16 gutter, 24 margin. */
export const grid = { columns: 4, gutter: 16, margin: 24, frameWidth: 393 } as const;

/** Minimum touch target (WCAG 2.5.5 / Apple HIG). */
export const touchTarget = 44;

/** Control sizes. Icon buttons sit in a 50×50 frame (Figma design brief). */
export const control = {
  height: 44,
  heightSmall: 36,
  iconButton: 50,
  field: 48,
  chip: 32,
  switch: { width: 51, height: 31, knob: 27 },
  listRow: { height: 96, media: 106 },
  scanButton: 62,
  /** Scan_identify_plant: shutter (84 with a 4 px ring) and the scan frame corners. */
  shutter: { size: 84, ring: 4 },
  scanFrame: { maxSize: 345, resultSize: 199, line: 6 },
  onboarding: { heroMaxHeight: 481, actionWidth: 250 },
  /** Free space under page content for the fixed tab bar: 48 px + 4 rem (+ safe area). */
  tabBarClearance: 112,
} as const;

/** Shadow under the raised Scan button (Figma: 0 4 4, #2D2D2D at 5%). */
export const shadow = { raised: '0 4px 4px rgb(45 45 45 / 5%)' } as const;

/** Icon sizes in px. Icons are drawn on a 14 px grid and scale cleanly. */
export const iconSize = {
  sm: 16,
  row: 20,
  field: 22,
  md: 24,
  lg: 32,
  tool: 36,
  feature: 56,
  xl: 96,
} as const;

export const motion = {
  durationFast: 150,
  durationBase: 250,
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

/**
 * Pairs that must meet a contrast ratio. Checked in tokens.test.ts.
 * 4.5 = WCAG AA body text; 3 = large text, icons and UI boundaries.
 */
export const contrastRequirements: ReadonlyArray<{
  fg: ColorRole;
  bg: ColorRole;
  min: 3 | 4.5;
  use: string;
}> = [
  { fg: 'text', bg: 'bg', min: 4.5, use: 'Body text on the page background' },
  { fg: 'text', bg: 'surface', min: 4.5, use: 'Body text on cards' },
  { fg: 'textMuted', bg: 'bg', min: 4.5, use: 'Secondary text on the page background' },
  { fg: 'textMuted', bg: 'surface', min: 4.5, use: 'Secondary text on cards' },
  { fg: 'primary', bg: 'bg', min: 4.5, use: 'Green links and labels' },
  { fg: 'primary', bg: 'surface', min: 4.5, use: 'Green text on cards' },
  { fg: 'onPrimary', bg: 'primary', min: 4.5, use: 'Primary button label, green health score bar' },
  { fg: 'onPrimary', bg: 'primaryHover', min: 4.5, use: 'Button label on hover and press' },
  {
    fg: 'primaryHover',
    bg: 'primarySoft',
    min: 4.5,
    use: 'Secondary button label on hover and press',
  },
  { fg: 'primary', bg: 'surface', min: 3, use: 'Secondary button outline' },
  { fg: 'primary', bg: 'bg', min: 3, use: 'Secondary button outline on the page' },
  {
    fg: 'onDisabled',
    bg: 'disabledSurface',
    min: 3,
    use: 'Disabled button label (exempt from AA; kept readable)',
  },
  { fg: 'danger', bg: 'surface', min: 4.5, use: 'Warning text' },
  {
    fg: 'onDanger',
    bg: 'danger',
    min: 4.5,
    use: 'Text on red badges and the red health score bar',
  },
  { fg: 'onPrimary', bg: 'primary', min: 3, use: '"Yes" answer icon on its green circle' },
  { fg: 'onDanger', bg: 'danger', min: 3, use: '"No" answer icon on its red circle' },
  { fg: 'primary', bg: 'surface', min: 3, use: 'Ring around a chosen "Yes" answer' },
  { fg: 'text', bg: 'chip', min: 4.5, use: 'Info chip label' },
  {
    fg: 'primary',
    bg: 'primarySoft',
    min: 4.5,
    use: 'Hub "Tips" and "Q&A" labels, avatar initials',
  },
  { fg: 'danger', bg: 'dangerSoft', min: 4.5, use: 'Hub "Help" label' },
  { fg: 'borderStrong', bg: 'bg', min: 3, use: 'Switch track when off' },
  { fg: 'primary', bg: 'bg', min: 3, use: 'Switch track when on, selected tab line' },
  { fg: 'accent', bg: 'bg', min: 3, use: 'Large green icons' },
  { fg: 'water', bg: 'surface', min: 4.5, use: 'Water calculator amount' },
  { fg: 'iconMuted', bg: 'bg', min: 3, use: 'Inactive icons' },
  { fg: 'focus', bg: 'bg', min: 3, use: 'Focus ring' },
  { fg: 'onCamera', bg: 'camera', min: 4.5, use: 'Text and icons on the camera screen' },
  { fg: 'primary', bg: 'surface', min: 4.5, use: 'Selected scan mode label' },
];

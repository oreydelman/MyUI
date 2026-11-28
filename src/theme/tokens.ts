/** Structural design tokens: identical in every app. Colors live in the brand palette. */

/** Corner radii in px. Keep them as strings in `sx`: a bare number is multiplied by 4. */
export const radius = {
  control: '8px',
  button: '10px',
  row: '12px',
  indicator: '14px',
  card: '16px',
  dialog: '20px',
  pill: '999px',
} as const;

/** Motion durations in ms. */
export const duration = { fast: 150, base: 200, slow: 300 } as const;

export const easing = {
  standard: 'ease',
  emphasized: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

/** Control and shell sizes in px. */
export const sizes = {
  touchTarget: 40,
  buttonHeight: 40,
  buttonHeightLarge: 48,
  inputHeight: 56,
  inputHeightSmall: 36,
  headerHeight: 56,
  sidebarWidth: 255,
  sidebarCollapsedWidth: 64,
  bottomNavHeight: 60,
  fab: 56,
  pageMaxWidth: 1600,
} as const;

export const media = {
  /** Wrap hover transforms in this so they don't stick after a tap on touch screens. */
  canHover: '@media (hover: hover)',
  coarsePointer: '@media (pointer: coarse)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
} as const;

/** Structural design tokens shared by web and native. Colors live in the brand palette. */

/** Corner radii in px (web) and density-independent points (native). */
export const radiusValues = {
  control: 8,
  button: 10,
  row: 12,
  indicator: 14,
  card: 16,
  dialog: 20,
  pill: 999,
} as const;

/** Motion durations in ms. */
export const duration = { fast: 150, base: 200, slow: 300 } as const;

/** Control and shell sizes. */
export const sizes = {
  touchTarget: 40,
  /** Icon buttons on touch screens, where a 40 target is easy to miss next to a tappable card. */
  touchTargetComfortable: 44,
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

/** The base spacing step: `spacing(2)` is 16. */
export const SPACING_UNIT = 8;

/** Minimum window widths, matching MUI's defaults. */
export const breakpoints = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } as const;

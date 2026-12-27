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

/** The faint edge of menus and other floating surfaces, in both color modes. */
export const floatingBorderColor = 'rgba(148, 163, 184, 0.08)';

/** The help bubble of `InfoTooltip`: a slate card, lighter than the near-black regular tooltip. */
export const infoTooltipColors = {
  background: '#1e293b',
  border: 'rgba(255, 255, 255, 0.08)',
} as const;

/** The toggle group's sliding thumb, in ms: Lyra's timing, a little slower than `duration.base`. */
export const toggleThumbDuration = 220;

/** The tint behind a `MetricChip`: Lyra's `${color}18` (hex 18 ≈ 9.4%). */
/** Behind a row being swiped away: Lyra's red, the same in both color modes. */
export const swipeDeleteColor = '#ef4444';
export const swipeDeleteTextColor = '#ffffff';

/** The tint behind a MetricChip: Lyra's ${color}18 (hex 18 ≈ 9.4%). */
export const metricChipTint = 0x18 / 255;

/** A dialog's close button: MUI's mid grey (`grey.500`), the same in both color modes. */
export const dialogCloseColor = '#9e9e9e';

/** Motion durations in ms. */
export const duration = { fast: 150, base: 200, slow: 300 } as const;

/** A deleted row leaving, in ms: it slides out, then the gap closes. */
export const rowExit = { slideDuration: 200, closeDuration: 240 } as const;

/** How long a changed digit rolls, in ms: slower than the interaction durations so it can be read. */
export const digitRollDuration = 450;

/** Content that slides in when its position changes: how far it travels (px) and for how long (ms). */
export const slideIn = { distance: 44, duration: 260 } as const;

/** A row that joins a list: how long it opens, and how long its tint takes to fade, in ms. */
export const rowEntrance = { duration: 340, tintDuration: 1100, tintOpacity: 0.24 } as const;

/** How things answer a finger: buttons and cards shrink, rows tint, the rest dims. */
export const press = {
  controlScale: 0.96,
  cardScale: 0.98,
  /** Under the shrink. */
  brightness: 0.88,
  /** Primary over a pressed row. */
  tintAlpha: 0.16,
  dimOpacity: 0.7,
  /** In is near instant, so the answer comes with the touch. Letting go pops back over `slow`. */
  inDuration: 90,
} as const;

/** Skeleton pulse: one full fade out and back in, and how far it fades. Same on web and native. */
export const skeletonPulse = { cycle: duration.slow * 6, dimOpacity: 0.45 } as const;

/** Control and shell sizes. */
export const sizes = {
  touchTarget: 40,
  buttonHeight: 40,
  buttonHeightLarge: 48,
  inputHeight: 56,
  inputHeightSmall: 36,
  topBarHeight: 54,
  sidebarHeaderHeight: 56,
  topBarControl: 36,
  compactControl: 30,
  menuTrigger: 32,
  sidebarWidth: 255,
  /** The phone drawer: narrower than the sidebar, still fits Lyra's footer links on one line. */
  drawerWidth: 246,
  sidebarCollapsedWidth: 64,
  bottomNavHeight: 60,
  fab: 56,
  pageMaxWidth: 1600,
} as const;

/** The base spacing step: `spacing(2)` is 16. */
export const SPACING_UNIT = 8;

/** Minimum window widths, matching MUI's defaults. */
export const breakpoints = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } as const;

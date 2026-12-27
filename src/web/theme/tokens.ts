import { radiusValues } from '../../core/theme/tokens';

export {
  duration,
  floatingBorderColor,
  infoTooltipColors,
  press,
  sizes,
} from '../../core/theme/tokens';

/** Corner radii as CSS values. Keep them as strings in `sx`: a bare number is multiplied by 4. */
export const radius = Object.fromEntries(
  Object.entries(radiusValues).map(([name, value]) => [name, `${value}px`])
) as Record<keyof typeof radiusValues, string>;

export const easing = {
  standard: 'ease',
  emphasized: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /** Starts at full speed and settles, for things that answer a tap or a finger. */
  settle: 'cubic-bezier(0.2, 0.8, 0.2, 1)',

  /** Slightly past the target and back. For letting go of something, not for entrances. */
  spring: 'cubic-bezier(0.3, 1.35, 0.55, 1)',
} as const;

export const media = {
  /** Wrap hover transforms in this so they don't stick after a tap on touch screens. */
  canHover: '@media (hover: hover)',
  coarsePointer: '@media (pointer: coarse)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
} as const;

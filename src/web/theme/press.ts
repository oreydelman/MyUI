import { alpha, type Theme } from '@mui/material/styles';

import { duration, easing, media, press } from './tokens';

const IN = { transitionDuration: `${press.inDuration}ms` };

const PRESSED = '&:active:not(:has(button:active, a:active, input:active, [role="button"]:active))';

/**
 * The pop back after a press, for the `transition` of `pressStyles.control` or `.card`.
 *
 * @example
 * transition: `border-color 200ms ease, ${pressTransition}`
 */
export const pressTransition = [
  `scale ${duration.slow}ms ${easing.spring}`,
  `filter ${duration.base}ms ${easing.standard}`,
].join(', ');

// `scale`, not `transform`, so it adds to a transform the control already has (a hover lift, a
// rotated arrow).
const shrink = (selector: string, scale: number) => ({
  [selector]: { ...IN, opacity: 1, scale: `${scale}`, filter: `brightness(${press.brightness})` },
  [media.reducedMotion]: { transition: 'none', [selector]: { scale: 'none' } },
});

/**
 * Press feedback for `sx`: buttons and cards shrink, rows tint.
 *
 * @example
 * <Box onClick={open} sx={[{ cursor: 'pointer' }, pressStyles.row]} />
 */
export const pressStyles = {
  control: shrink('&:active', press.controlScale),
  card: shrink(PRESSED, press.cardScale),
  row: (theme: Theme) => ({
    [PRESSED]: {
      ...IN,
      opacity: 1,
      backgroundColor: alpha(theme.palette.primary.main, press.tintAlpha),
    },
  }),
};

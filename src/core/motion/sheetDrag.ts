import { duration } from '../theme/tokens';
import type { Spring } from './spring';

/** How a bottom sheet answers a drag. Distances in px, speeds in px per ms. */
export const SHEET_DRAG = {
  /** Travel before a touch counts as a drag, so taps pass. */
  slop: 6,
  /** The furthest a pull up can lift the sheet. */
  maxLift: 48,
  /** Share of the sheet's height that closes it, counting how far a flick would have carried on. */
  closeShare: 0.5,
  /** A finger that rested longer than this, in ms, before letting go has no speed left. */
  flickWindow: 80,
} as const;

/** Back to rest: a little overshoot, because a finger threw it. */
export const SHEET_RETURN_SPRING: Spring = { duration: duration.slow, bounce: 0.15 };
/** Off the screen: no overshoot, there is nothing to come back to. */
export const SHEET_CLOSE_SPRING: Spring = { duration: duration.slow, bounce: 0 };

/** iOS scrolling keeps this share of its speed every ms, so a flick carries as far as people expect. */
const DECELERATION = 0.998;
/** iOS scrolling's resistance past an edge. */
const RESISTANCE = 0.55;

/** Where the sheet sits for a finger moved `distance` down: along with it, or resisting a pull up. */
export const getSheetOffset = (distance: number) => {
  if (distance >= 0) {
    return distance;
  }

  const { maxLift } = SHEET_DRAG;

  return -maxLift * (1 - 1 / ((-distance * RESISTANCE) / maxLift + 1));
};

/** Whether letting go closes the sheet: dragged far enough, or flicked down hard enough. */
export const shouldCloseSheet = ({
  offset,
  velocity,
  height,
}: {
  offset: number;
  velocity: number;
  height: number;
}) => {
  const carriedOn = (velocity * DECELERATION) / (1 - DECELERATION);

  return offset > 0 && offset + carriedOn > height * SHEET_DRAG.closeShare;
};

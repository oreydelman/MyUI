import { useMemo, useRef } from 'react';
import { PanResponder, type PanResponderGestureState } from 'react-native';

/**
 * Where and how far a swipe works the phone drawer, in points. The open zone starts a little in
 * from the screen's start edge: Android's back gesture (and a phone browser's back swipe) owns
 * the edge itself, so a zone at the edge would either never fire or take back away.
 */
export const DRAWER_SWIPE = {
  /** Left to the system at the start edge. */
  edgeGap: 20,
  /** Width of the zone, after the gap, where a swipe can open the drawer. */
  zoneWidth: 44,
  /** Sideways travel before a move counts as a swipe, so taps and vertical scrolls pass. */
  slop: 10,
  /** Share of the drawer's width dragged back that closes it on release. */
  closeShare: 0.35,
  /** Release speed toward the start (points per ms) that closes it whatever the distance. */
  flickSpeed: 0.4,
} as const;

interface Swipe {
  dx: number;
  dy: number;
  isRtl: boolean;
}

/** Travel toward the screen's end edge: positive when the finger moves away from the start. */
const towardEnd = ({ dx, isRtl }: Pick<Swipe, 'dx' | 'isRtl'>) => (isRtl ? -dx : dx);

/** A sideways move past the slop, more sideways than vertical. */
const isSideways = ({ dx, dy }: Swipe) =>
  Math.abs(dx) > DRAWER_SWIPE.slop && Math.abs(dx) > Math.abs(dy) * 2;

/** Whether a touch that started at `x0` (from the screen's left) and moved toward the end opens the drawer. */
export const isOpenSwipe = (swipe: Swipe & { x0: number; screenWidth: number }) => {
  const fromStart = swipe.isRtl ? swipe.screenWidth - swipe.x0 : swipe.x0;
  const inZone =
    fromStart >= DRAWER_SWIPE.edgeGap && fromStart <= DRAWER_SWIPE.edgeGap + DRAWER_SWIPE.zoneWidth;

  return inZone && isSideways(swipe) && towardEnd(swipe) > 0;
};

/** Whether a move on the open drawer is a drag back toward the start edge. */
export const isCloseSwipe = (swipe: Swipe) => isSideways(swipe) && towardEnd(swipe) < 0;

/** How open the drawer is (1 open, 0 shut) while dragged `dx` from fully open. */
export const dragProgress = ({
  dx,
  isRtl,
  width,
}: Pick<Swipe, 'dx' | 'isRtl'> & { width: number }) =>
  Math.min(1, Math.max(0, 1 + towardEnd({ dx, isRtl }) / width));

/** Whether letting go of a drag closes the drawer: dragged far enough, or flicked toward the start. */
export const shouldCloseOnRelease = ({
  dx,
  vx,
  isRtl,
  width,
}: Pick<Swipe, 'dx' | 'isRtl'> & { vx: number; width: number }) =>
  -towardEnd({ dx, isRtl }) > width * DRAWER_SWIPE.closeShare ||
  -towardEnd({ dx: vx, isRtl }) > DRAWER_SWIPE.flickSpeed;

type Handlers = Record<string, unknown>;

/**
 * Pan handlers for the shell's screen: a swipe from just inside the start edge opens the drawer.
 * The move is claimed in the capture phase, so it wins over scroll views, but only once it is a
 * clear sideways swipe from the zone; taps and vertical scrolls never reach it.
 */
export const useOpenSwipe = (options: {
  isEnabled: boolean;
  isRtl: boolean;
  screenWidth: number;
  onOpen: () => void;
}): Handlers => {
  const latest = useRef(options);
  latest.current = options;

  return useMemo(() => {
    const claims = (_: unknown, g: PanResponderGestureState) => {
      const { isEnabled, isRtl, screenWidth } = latest.current;

      return isEnabled && isOpenSwipe({ x0: g.x0, dx: g.dx, dy: g.dy, isRtl, screenWidth });
    };

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: claims,
      onPanResponderGrant: () => latest.current.onOpen(),
      onPanResponderTerminationRequest: () => true,
    }).panHandlers;
  }, []);
};

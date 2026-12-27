import { duration } from '../theme/tokens';
import type { Spring } from './spring';

/** How a swiped row behaves, shared by web and native. Distances are px (points on native). */
export const SWIPE_DELETE = {
  /** Share of the row's width dragged that deletes it on release. */
  deleteShare: 0.4,
  /** Release speed (px per ms) that deletes it whatever the distance. */
  flickSpeed: 0.4,
  /** A flick shorter than this is more likely a shaky tap. */
  minFlickTravel: 30,
  /** Release speed back toward the row's place that cancels a long drag. */
  cancelSpeed: 0.2,
  /** A finger that rested longer than this, in ms, before letting go has no speed left. */
  flickWindow: 80,
  /** How much of the finger's travel the row follows when dragged the wrong way. */
  resistance: 0.2,
} as const;

/** Back to its place: a little overshoot, because a finger let it go. */
export const SWIPE_RETURN_SPRING: Spring = { duration: duration.slow, bounce: 0.2 };

/** Where the row sits for a finger that moved `travel` toward the reading start. */
export const getSwipeOffset = (travel: number) =>
  travel < 0 ? travel * SWIPE_DELETE.resistance : travel;

/** Whether the row is far enough that letting go deletes it. */
export const isSwipeArmed = (travel: number, rowWidth: number) =>
  rowWidth > 0 && travel > rowWidth * SWIPE_DELETE.deleteShare;

export interface SwipeRelease {
  /** Distance toward the reading start; negative the other way. */
  travel: number;
  /** Speed toward the reading start, px per ms. */
  speed: number;
  rowWidth: number;
}

/** Whether letting go deletes the row: dragged far enough, or flicked. */
export const shouldDeleteOnRelease = ({ travel, speed, rowWidth }: SwipeRelease) => {
  const isFlick = travel > SWIPE_DELETE.minFlickTravel && speed > SWIPE_DELETE.flickSpeed;
  const isPulledBack = speed < -SWIPE_DELETE.cancelSpeed;

  return isFlick || (isSwipeArmed(travel, rowWidth) && !isPulledBack);
};

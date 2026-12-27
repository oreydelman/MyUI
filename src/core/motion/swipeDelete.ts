import { duration } from '../theme/tokens';
import type { Spring } from './spring';

export const SWIPE_DELETE = {
  deleteShare: 0.4,
  flickSpeed: 0.4,
  minFlickTravel: 30,
  cancelSpeed: 0.2,
  flickWindow: 80,
  resistance: 0.2,
} as const;

export const SWIPE_RETURN_SPRING: Spring = { duration: duration.slow, bounce: 0.2 };

export const getSwipeOffset = (travel: number) =>
  travel < 0 ? travel * SWIPE_DELETE.resistance : travel;

export const isSwipeArmed = (travel: number, rowWidth: number) =>
  rowWidth > 0 && travel > rowWidth * SWIPE_DELETE.deleteShare;

export interface SwipeRelease {
  travel: number;
  speed: number;
  rowWidth: number;
}

export const shouldDeleteOnRelease = ({ travel, speed, rowWidth }: SwipeRelease) => {
  const isFlick = travel > SWIPE_DELETE.minFlickTravel && speed > SWIPE_DELETE.flickSpeed;
  const isPulledBack = speed < -SWIPE_DELETE.cancelSpeed;

  return isFlick || (isSwipeArmed(travel, rowWidth) && !isPulledBack);
};

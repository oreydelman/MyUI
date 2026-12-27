import { duration } from '../theme/tokens';
import type { Spring } from './spring';

export const SHEET_DRAG = {
  slop: 6,
  maxLift: 48,
  closeShare: 0.5,
  flickWindow: 80,
} as const;

export const SHEET_RETURN_SPRING: Spring = { duration: duration.slow, bounce: 0.15 };
export const SHEET_CLOSE_SPRING: Spring = { duration: duration.slow, bounce: 0 };

const DECELERATION = 0.998;
const RESISTANCE = 0.55;

export const getSheetOffset = (distance: number) => {
  if (distance >= 0) {
    return distance;
  }

  const { maxLift } = SHEET_DRAG;

  return -maxLift * (1 - 1 / ((-distance * RESISTANCE) / maxLift + 1));
};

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

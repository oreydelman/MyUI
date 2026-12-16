import Box, { type BoxProps } from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { useState } from 'react';

import { radiusValues, skeletonPulse } from '../../core/theme/tokens';
import { media } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: ${skeletonPulse.dimOpacity}; }
`;

export type SkeletonRadius = number | keyof typeof radiusValues;

export interface SkeletonProps extends Omit<BoxProps, 'children' | 'width' | 'height'> {
  width?: number | string;
  height: number | string;
  /** A theme radius name or a number. `pill` on a square makes a circle. Default `control`. */
  radius?: SkeletonRadius;
}

/**
 * One placeholder shape for content that is loading. Build a page's skeleton from these inside the
 * page's own layout. Every skeleton pulses in step; the pulse stops under reduced motion. Hidden
 * from screen readers: label the region that holds them as loading.
 *
 * @example
 * <Row spacing={1.5} alignItems="center">
 *   <Skeleton width={40} height={40} radius="pill" />
 *   <Skeleton width="60%" height={14} />
 * </Row>
 */
export const Skeleton = ({ width, height, radius = 'control', sx, ...props }: SkeletonProps) => {
  // A negative delay tied to the clock puts every skeleton at the same point of the pulse, so
  // shapes that mount at different moments still breathe together.
  const [delay] = useState(() => -(Date.now() % skeletonPulse.cycle));

  return (
    <Box
      aria-hidden
      data-testid="skeleton"
      {...props}
      sx={mergeSx(
        {
          width,
          height,
          flexShrink: 0,
          borderRadius: `${typeof radius === 'number' ? radius : radiusValues[radius]}px`,
          bgcolor: 'action.disabledBackground',
          animation: `${pulse} ${skeletonPulse.cycle}ms ease-in-out ${delay}ms infinite`,
          [media.reducedMotion]: { animation: 'none' },
        },
        sx
      )}
    />
  );
};

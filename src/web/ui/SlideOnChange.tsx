import Box, { type BoxProps } from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { type ReactNode, useLayoutEffect, useRef } from 'react';

import { slideIn } from '../../core/theme/tokens';
import { easing } from '../theme/tokens';
import { animateElement } from '../utils/animate';
import { mergeSx } from '../utils/sx';

export type SlideOnChangeProps = Omit<BoxProps, 'children' | 'position'> & {
  /** Where the content sits in its order, such as a month's number. Higher is further ahead. */
  position: number;
  children: ReactNode;
};

/**
 * Slides its content in from the side it comes from when `position` changes: from the reading end
 * when moving ahead, from the start when moving back. The content is not remounted.
 *
 * @example
 * <SlideOnChange position={month.year() * 12 + month.month()}><MonthSummary /></SlideOnChange>
 */
export const SlideOnChange = ({ position, children, sx, ...props }: SlideOnChangeProps) => {
  const { direction } = useTheme();
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const shownPosition = useRef(position);
  const isRtl = direction === 'rtl';

  useLayoutEffect(() => {
    const isAhead = position > shownPosition.current;
    const hasMoved = position !== shownPosition.current;

    shownPosition.current = position;

    if (!hasMoved || !frame.current || !content.current) {
      return;
    }

    const clippedFrame = frame.current;
    const offset = slideIn.distance * (isAhead ? 1 : -1) * (isRtl ? -1 : 1);
    const animation = animateElement(
      content.current,
      [
        { transform: `translateX(${offset}px)`, opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: slideIn.duration, easing: easing.settle }
    );

    if (!animation) {
      return;
    }

    // Only while moving: clipping all the time would cut the shadows of cards inside.
    clippedFrame.style.overflowX = 'clip';
    animation.onfinish = () => {
      clippedFrame.style.overflowX = '';
    };

    return () => {
      animation.cancel();
      clippedFrame.style.overflowX = '';
    };
  }, [position, isRtl]);

  return (
    <Box
      {...props}
      ref={frame}
      sx={mergeSx({ display: 'flex', flexDirection: 'column', minWidth: 0 }, sx)}
    >
      <Box
        ref={content}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: '1 1 auto',
          minWidth: 0,
          gap: 'inherit',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

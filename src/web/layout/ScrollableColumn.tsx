import type { SxProps, Theme } from '@mui/material/styles';
import { forwardRef } from 'react';

import { mergeSx } from '../utils/sx';
import { Column, type ColumnProps } from './Column';
import { getScrollbarStyle } from './scrollbarStyle';

export interface ScrollableColumnProps extends ColumnProps {
  maxHeight?: number | string;
}

/**
 * Column that scrolls vertically with the themed scrollbar.
 *
 * @example
 * <ScrollableColumn flex={1} minHeight={0} spacing={1}>{rows}</ScrollableColumn>
 */
export const ScrollableColumn = forwardRef<HTMLDivElement, ScrollableColumnProps>(
  ({ maxHeight = 'none', sx, ...props }, ref) => {
    const base = {
      maxHeight,
      overflowY: 'auto',
      overflowX: 'hidden',
      pr: { xs: 0, md: 1 },
      // Content taller than the column scrolls; flex would otherwise squeeze the rows into each other.
      '& > *': { flexShrink: 0 },
    } as const;
    // A plain sx object replaces the defaults key by key, so `pr: 0` also clears the responsive
    // `md` padding instead of losing to its media query.
    const isPlainObject = typeof sx === 'object' && sx !== null && !Array.isArray(sx);
    const resolvedSx: SxProps<Theme> = isPlainObject
      ? mergeSx(getScrollbarStyle, { ...base, ...sx })
      : mergeSx(base, getScrollbarStyle, sx);

    return <Column ref={ref} {...props} sx={resolvedSx} />;
  }
);

ScrollableColumn.displayName = 'ScrollableColumn';

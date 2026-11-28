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
  ({ maxHeight = 'none', sx, ...props }, ref) => (
    <Column
      ref={ref}
      {...props}
      sx={mergeSx(
        { maxHeight, overflowY: 'auto', overflowX: 'hidden', pr: { xs: 0, md: 1 } },
        getScrollbarStyle,
        sx
      )}
    />
  )
);

ScrollableColumn.displayName = 'ScrollableColumn';

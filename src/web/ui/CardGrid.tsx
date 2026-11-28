import Box, { type BoxProps } from '@mui/material/Box';
import { forwardRef } from 'react';

import { mergeSx } from '../utils/sx';

export interface CardGridColumns {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export type CardGridProps = Omit<BoxProps, 'ref'> & { columns?: CardGridColumns };

const DEFAULT_COLUMNS: CardGridColumns = { xs: 1, sm: 2, lg: 3 };

const toTemplate = (columns: CardGridColumns) =>
  Object.fromEntries(
    Object.entries(columns).map(([breakpoint, count]) => [
      breakpoint,
      `repeat(${count}, minmax(0, 1fr))`,
    ])
  );

/**
 * The grid of entity cards: one column on phones, two from `sm`, three from `lg`.
 *
 * @example
 * <CardGrid>{items.map(item => <ClickableCard key={item.id}>…</ClickableCard>)}</CardGrid>
 */
export const CardGrid = forwardRef<HTMLDivElement, CardGridProps>(
  ({ columns = DEFAULT_COLUMNS, sx, ...props }, ref) => (
    <Box
      ref={ref}
      {...props}
      sx={mergeSx({ display: 'grid', gap: 2, gridTemplateColumns: toTemplate(columns) }, sx)}
    />
  )
);

CardGrid.displayName = 'CardGrid';

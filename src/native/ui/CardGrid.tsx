import { Children, type ComponentRef, forwardRef, isValidElement } from 'react';
import { useWindowDimensions, View, type ViewProps } from 'react-native';

import { breakpoints } from '../../core/theme/tokens';
import { useTheme } from '../theme/AppThemeProvider';

export interface CardGridColumns {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

export type CardGridProps = ViewProps & { columns?: CardGridColumns };

const DEFAULT_COLUMNS: CardGridColumns = { xs: 1, sm: 2, lg: 3 };
const ORDER = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

// Like CSS media queries: the largest breakpoint that fits and names a count wins.
const countColumns = (columns: CardGridColumns, width: number) =>
  ORDER.reduce((count, name) => (width >= breakpoints[name] ? (columns[name] ?? count) : count), 1);

/**
 * The grid of entity cards: one column on phones, two from 600 points, three from 1200.
 *
 * @example
 * <CardGrid>{items.map(item => <ClickableCard key={item.id}>…</ClickableCard>)}</CardGrid>
 */
export const CardGrid = forwardRef<ComponentRef<typeof View>, CardGridProps>(
  ({ columns = DEFAULT_COLUMNS, children, ...props }, ref) => {
    const theme = useTheme();
    const { width } = useWindowDimensions();
    const gap = theme.spacing(2);
    // Rounded down, so a full row never adds up to more than 100% and wraps early.
    const cellWidth = `${Math.floor(1000000 / countColumns(columns, width)) / 10000}%` as const;

    return (
      <View ref={ref} {...props}>
        {/* Percent widths can't be combined with a column gap, so cells pad themselves and this
            view pulls the outer padding back. */}
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            rowGap: gap,
            marginHorizontal: -gap / 2,
          }}
        >
          {Children.toArray(children).map((child, index) => (
            <View
              key={isValidElement(child) ? child.key : index}
              testID="card-grid-cell"
              style={{ width: cellWidth, paddingHorizontal: gap / 2 }}
            >
              {child}
            </View>
          ))}
        </View>
      </View>
    );
  }
);

CardGrid.displayName = 'CardGrid';

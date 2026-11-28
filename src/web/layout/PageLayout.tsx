import { forwardRef } from 'react';

import { sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { Column, type ColumnProps } from './Column';

export interface PageLayoutProps extends ColumnProps {
  /** Let a long page grow with its content instead of filling the viewport height. */
  hasNaturalHeight?: boolean;
}

/**
 * The container of every page: responsive padding, 1600px max width, centered.
 *
 * @example
 * <PageLayout hasNaturalHeight><SectionCard title="Today">{list}</SectionCard></PageLayout>
 */
export const PageLayout = forwardRef<HTMLDivElement, PageLayoutProps>(
  ({ hasNaturalHeight = false, spacing = 2, sx, ...props }, ref) => (
    // Pages that fill the viewport need a fixed 100% height; long pages must grow with their
    // content, otherwise flex children shrink and cards collapse.
    <Column
      ref={ref}
      height={hasNaturalHeight ? undefined : '100%'}
      width="100%"
      maxWidth={sizes.pageMaxWidth}
      spacing={spacing}
      alignSelf="center"
      {...props}
      sx={mergeSx({ px: { xs: 2, sm: 3, md: 4, lg: 5 }, py: 2, flexShrink: 0 }, sx)}
    />
  )
);

PageLayout.displayName = 'PageLayout';

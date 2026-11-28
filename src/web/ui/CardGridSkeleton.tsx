import Skeleton from '@mui/material/Skeleton';

import { useLabels } from '../../core/labels/MyUIProvider';
import { radius } from '../theme/tokens';
import { CardGrid, type CardGridProps } from './CardGrid';

export type CardGridSkeletonProps = Omit<CardGridProps, 'children'> & {
  count?: number;
  cardHeight?: number;
};

/**
 * Loading placeholder for a `CardGrid`. Pass the same `columns` as the real grid.
 *
 * @example
 * if (isLoading) return <CardGridSkeleton count={6} />;
 */
export const CardGridSkeleton = ({
  count = 6,
  cardHeight = 180,
  ...props
}: CardGridSkeletonProps) => {
  const labels = useLabels();

  return (
    <CardGrid aria-busy aria-label={labels.loading} role="status" {...props}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton
          key={index}
          variant="rounded"
          height={cardHeight}
          sx={{ borderRadius: radius.card }}
        />
      ))}
    </CardGrid>
  );
};

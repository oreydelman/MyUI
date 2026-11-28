import Skeleton from '@mui/material/Skeleton';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Column, type ColumnProps } from '../layout/Column';
import { Row } from '../layout/Row';

export interface ListSkeletonProps extends Omit<ColumnProps, 'children'> {
  rows?: number;
  /** Placeholder for the value at the end of each row. */
  hasTrailing?: boolean;
}

/**
 * Loading placeholder shaped like a list of `ListRow`s.
 *
 * @example
 * if (isLoading) return <ListSkeleton rows={6} />;
 */
export const ListSkeleton = ({ rows = 5, hasTrailing = true, ...props }: ListSkeletonProps) => {
  const labels = useLabels();

  return (
    <Column spacing={1} aria-busy aria-label={labels.loading} role="status" {...props}>
      {Array.from({ length: rows }, (_, index) => (
        <Row key={index} spacing={1.5} alignItems="center" sx={{ px: 1, py: 0.75 }}>
          <Skeleton variant="rounded" width={40} height={40} sx={{ flexShrink: 0 }} />
          <Column sx={{ flex: 1 }}>
            <Skeleton variant="text" width="60%" />
            <Skeleton variant="text" width="40%" />
          </Column>
          {hasTrailing && <Skeleton variant="text" width={56} />}
        </Row>
      ))}
    </Column>
  );
};

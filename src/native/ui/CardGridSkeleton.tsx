import { Animated } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useTheme } from '../theme/AppThemeProvider';
import { CardGrid, type CardGridProps } from './CardGrid';
import { SkeletonBlock, usePulse } from './Skeleton';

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
  const theme = useTheme();
  const labels = useLabels();
  const opacity = usePulse();

  return (
    <Animated.View style={{ opacity }}>
      <CardGrid
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={labels.loading}
        accessibilityState={{ busy: true }}
        {...props}
      >
        {Array.from({ length: count }, (_, index) => (
          <SkeletonBlock key={index} height={cardHeight} radius={theme.radius.card} />
        ))}
      </CardGrid>
    </Animated.View>
  );
};

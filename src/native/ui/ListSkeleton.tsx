import { Animated, StyleSheet, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Column, Row } from '../layout';
import { useTheme } from '../theme/AppThemeProvider';
import { SkeletonBlock, usePulse } from './Skeleton';

export interface ListSkeletonProps extends Omit<ViewProps, 'children'> {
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
export const ListSkeleton = ({
  rows = 5,
  hasTrailing = true,
  style,
  ...props
}: ListSkeletonProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const opacity = usePulse();

  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={labels.loading}
      accessibilityState={{ busy: true }}
      {...props}
      style={[{ gap: theme.spacing(1), opacity }, style]}
    >
      {Array.from({ length: rows }, (_, index) => (
        <Row
          key={index}
          spacing={1.5}
          alignItems="center"
          style={{ paddingHorizontal: theme.spacing(1), paddingVertical: theme.spacing(0.75) }}
        >
          <SkeletonBlock width={40} height={40} />
          <Column flex={1} spacing={1}>
            <SkeletonBlock width="60%" height={14} />
            <SkeletonBlock width="40%" height={12} />
          </Column>
          {hasTrailing && <SkeletonBlock width={56} height={14} style={styles.trailing} />}
        </Row>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({ trailing: { flexShrink: 0 } });

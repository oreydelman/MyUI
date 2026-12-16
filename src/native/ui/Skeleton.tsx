import { useEffect, useState } from 'react';
import {
  Animated,
  type DimensionValue,
  type StyleProp,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { radiusValues, skeletonPulse } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';

const startPulse = (opacity: Animated.Value) => {
  const fadeTo = (toValue: number) =>
    Animated.timing(opacity, {
      toValue,
      duration: skeletonPulse.cycle / 2,
      useNativeDriver: true,
    });
  const animation = Animated.loop(Animated.sequence([fadeTo(skeletonPulse.dimOpacity), fadeTo(1)]));

  animation.start();

  return animation;
};

/** An opacity that breathes while content loads, and stays still under reduced motion. */
export const usePulse = () => {
  const reduceMotion = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);

      return;
    }

    const animation = startPulse(opacity);

    return () => animation.stop();
  }, [opacity, reduceMotion]);

  return opacity;
};

/** One grey placeholder shape. Wrap a group of them in a view animated by `usePulse`. */
export const SkeletonBlock = ({
  width,
  height,
  radius,
  style,
}: {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) => {
  const theme = useTheme();

  return (
    <View
      testID="skeleton-block"
      style={[
        {
          width,
          height,
          borderRadius: radius ?? theme.radius.control,
          backgroundColor: theme.colors.action.disabledBackground,
        },
        style,
      ]}
    />
  );
};

// One loop drives every `Skeleton` on screen, so shapes that mount at different moments still
// breathe together. It runs while at least one is mounted.
const sharedPulse = {
  opacity: new Animated.Value(1),
  users: 0,
  animation: null as Animated.CompositeAnimation | null,
};

const joinSharedPulse = () => {
  sharedPulse.users += 1;

  if (sharedPulse.users === 1) {
    sharedPulse.animation = startPulse(sharedPulse.opacity);
  }

  return () => {
    sharedPulse.users -= 1;

    if (sharedPulse.users === 0) {
      sharedPulse.animation?.stop();
      sharedPulse.animation = null;
      sharedPulse.opacity.setValue(1);
    }
  };
};

export type SkeletonRadius = number | keyof typeof radiusValues;

export interface SkeletonProps extends Omit<ViewProps, 'children'> {
  width?: DimensionValue;
  height: DimensionValue;
  /** A theme radius name or a number. `pill` on a square makes a circle. Default `control`. */
  radius?: SkeletonRadius;
}

/**
 * One placeholder shape for content that is loading. Build a page's skeleton from these inside the
 * page's own layout. Every skeleton pulses in step; the pulse stops under reduced motion. Hidden
 * from screen readers: label the region that holds them as loading.
 *
 * @example
 * <Row spacing={1.5} alignItems="center">
 *   <Skeleton width={40} height={40} radius="pill" />
 *   <Skeleton width="60%" height={14} />
 * </Row>
 */
export const Skeleton = ({ width, height, radius = 'control', style, ...props }: SkeletonProps) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    return joinSharedPulse();
  }, [reduceMotion]);

  return (
    <Animated.View
      testID="skeleton"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      {...props}
      style={[
        {
          width,
          height,
          flexShrink: 0,
          borderRadius: typeof radius === 'number' ? radius : radiusValues[radius],
          backgroundColor: theme.colors.action.disabledBackground,
          opacity: reduceMotion ? 1 : sharedPulse.opacity,
        },
        style,
      ]}
    />
  );
};

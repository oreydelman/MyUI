import { useEffect, useState } from 'react';
import { Animated, type DimensionValue, type StyleProp, View, type ViewStyle } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';

/** An opacity that breathes while content loads, and stays still under reduced motion. */
export const usePulse = () => {
  const { duration } = useTheme();
  const reduceMotion = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);

      return;
    }

    const fadeTo = (toValue: number) =>
      Animated.timing(opacity, { toValue, duration: duration.slow * 3, useNativeDriver: true });
    const animation = Animated.loop(Animated.sequence([fadeTo(0.45), fadeTo(1)]));

    animation.start();

    return () => animation.stop();
  }, [opacity, reduceMotion, duration.slow]);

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

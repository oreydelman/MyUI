import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * A bar that empties toward the reading start. Purely visual: the owner runs the real timer.
 * Remount it (with a `key`) to restart. Hidden under reduced motion.
 */
export const CountdownBar = ({ duration, color }: { duration: number; color: string }) => {
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const animation = Animated.timing(progress, {
      toValue: 0,
      duration,
      easing: Easing.linear,
      // Width can't be driven natively.
      useNativeDriver: false,
    });

    animation.start();

    return () => animation.stop();
  }, [progress, duration, reduceMotion]);

  if (reduceMotion) {
    return null;
  }

  return (
    <Animated.View
      testID="countdown-bar"
      style={{
        height: 3,
        alignSelf: 'flex-start',
        backgroundColor: color,
        width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
      }}
    />
  );
};

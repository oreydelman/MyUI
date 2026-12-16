import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';

const CENTER_SLOT_SPRING = { stiffness: 420, damping: 36, mass: 1 } as const;

/**
 * Opens and closes the bottom bar's center slot, from 0 to 1, and keeps the button mounted until it
 * has finished leaving.
 */
export const useCreateButtonTransition = (hasAction: boolean) => {
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(hasAction ? 1 : 0));
  const [isPresent, setIsPresent] = useState(hasAction);

  if (hasAction && !isPresent) {
    setIsPresent(true);
  }

  useEffect(() => {
    if (!isPresent) {
      return;
    }

    if (reduceMotion) {
      progress.setValue(hasAction ? 1 : 0);
      setIsPresent(hasAction);

      return;
    }

    const animation = Animated.spring(progress, {
      toValue: hasAction ? 1 : 0,
      ...CENTER_SLOT_SPRING,
      // The slot's share of the bar is a layout property.
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished && !hasAction) {
        setIsPresent(false);
      }
    });

    return () => animation.stop();
  }, [hasAction, isPresent, reduceMotion, progress]);

  // The spring passes its target slightly, and a layout share can't be negative.
  const [share] = useState(() =>
    progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolateLeft: 'clamp' })
  );

  return { isPresent, share };
};

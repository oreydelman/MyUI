import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';

const INDICATOR_SPRING = { stiffness: 460, damping: 34, mass: 0.9 } as const;

/**
 * Follows `target` with a spring when `activeKey` changes. The first placement, layout-only moves
 * and reduced motion jump, so an indicator never flies in on load or lags behind a rotation.
 */
export const useSlidingValue = (target: number | null, activeKey: string | undefined) => {
  const reduceMotion = useReducedMotion();
  const [value] = useState(() => new Animated.Value(0));
  const placedKey = useRef<string>(undefined);

  useEffect(() => {
    if (target === null || activeKey === undefined) {
      return;
    }

    const shouldSlide =
      !reduceMotion && placedKey.current !== undefined && placedKey.current !== activeKey;

    placedKey.current = activeKey;

    if (!shouldSlide) {
      value.setValue(target);

      return;
    }

    // No cleanup: the next spring or `setValue` takes over from wherever this one is.
    Animated.spring(value, { toValue: target, ...INDICATOR_SPRING, useNativeDriver: true }).start();
  }, [target, activeKey, reduceMotion, value]);

  return value;
};

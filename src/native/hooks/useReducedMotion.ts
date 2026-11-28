import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * True when the user asked the system to reduce motion. Every new animation checks it.
 *
 * @example
 * const reduceMotion = useReducedMotion();
 */
export const useReducedMotion = () => {
  const [isReduced, setIsReduced] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    void AccessibilityInfo.isReduceMotionEnabled()?.then(value => {
      if (isCurrent) {
        setIsReduced(value);
      }
    });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsReduced);

    return () => {
      isCurrent = false;
      subscription?.remove();
    };
  }, []);

  return isReduced;
};

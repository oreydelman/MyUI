import { useEffect, useRef, useState } from 'react';
import { Animated, type GestureResponderEvent, type PressableProps } from 'react-native';

import { toSpringPhysics } from '../../core/motion/spring';
import { press } from '../../core/theme/tokens';
import { useTheme } from '../theme/AppThemeProvider';
import { useReducedMotion } from './useReducedMotion';

/** Past the target and back, as the web's `easing.spring`. */
const RELEASE_BOUNCE = 0.3;

/**
 * Shrinks a button or card while pressed and pops it back. Put `scaleStyle` on an `Animated` view
 * and `pressHandlers` on the `Pressable`.
 *
 * @example
 * const { isPressed, scaleStyle, pressHandlers } = usePress('card', props);
 */
export const usePress = (
  kind: 'control' | 'card',
  { onPressIn, onPressOut, disabled }: Pick<PressableProps, 'onPressIn' | 'onPressOut' | 'disabled'>
) => {
  const theme = useTheme();
  const pressedScale = kind === 'card' ? press.cardScale : press.controlScale;
  const reduceMotion = useReducedMotion();
  const [scale] = useState(() => new Animated.Value(1));
  const [isPressed, setIsPressed] = useState(false);
  const wasPressed = useRef(false);
  // A button that turns off under the finger never hears it leave.
  const isDown = isPressed && !disabled;

  useEffect(() => {
    if (disabled) {
      setIsPressed(false);
    }
  }, [disabled]);

  useEffect(() => {
    if (reduceMotion) {
      scale.setValue(1);

      return;
    }

    // Nothing to come back from when it first appears.
    if (!isDown && !wasPressed.current) {
      return;
    }

    wasPressed.current = true;

    const animation = isDown
      ? Animated.timing(scale, {
          toValue: pressedScale,
          duration: press.inDuration,
          useNativeDriver: true,
        })
      : Animated.spring(scale, {
          toValue: 1,
          ...toSpringPhysics({ duration: theme.duration.slow, bounce: RELEASE_BOUNCE }),
          useNativeDriver: true,
        });

    animation.start();

    return () => animation.stop();
  }, [isDown, reduceMotion, pressedScale, scale, theme.duration.slow]);

  return {
    isPressed: isDown,
    scaleStyle: { transform: [{ scale }] },
    pressHandlers: {
      onPressIn: (event: GestureResponderEvent) => {
        setIsPressed(true);
        onPressIn?.(event);
      },
      onPressOut: (event: GestureResponderEvent) => {
        setIsPressed(false);
        onPressOut?.(event);
      },
    },
  };
};

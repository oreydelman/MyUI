import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, type LayoutChangeEvent, PanResponder } from 'react-native';

import {
  getSheetOffset,
  SHEET_CLOSE_SPRING,
  SHEET_DRAG,
  SHEET_RETURN_SPRING,
  shouldCloseSheet,
} from '../../core/motion/sheetDrag';
import { toSpringPhysics } from '../../core/motion/spring';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';

/** Where the sheet starts its way in, and its height until it is measured. */
const START_OFFSET = 320;

/**
 * A bottom sheet's motion: its way in, and dragging it by the handle, with a flick to close.
 *
 * @example
 * const { offset, backdropOpacity, measureSheet, panHandlers } = useSheetMotion(isOpen, close);
 */
export const useSheetMotion = (isOpen: boolean, closeSheet: () => void) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [offset] = useState(() => new Animated.Value(START_OFFSET));
  const [height, setHeight] = useState(START_OFFSET);
  const latest = useRef({ isOpen, closeSheet, height, reduceMotion });
  latest.current = { isOpen, closeSheet, height, reduceMotion };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (reduceMotion) {
      offset.setValue(0);

      return;
    }

    offset.setValue(START_OFFSET);
    const animation = Animated.timing(offset, {
      toValue: 0,
      duration: theme.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [offset, isOpen, reduceMotion, theme.duration.base]);

  const panHandlers = useMemo(() => {
    let grabbedAt = 0;
    let movedAt = 0;

    /** `speed` is in points per ms, as gestures report it. */
    const settle = (speed = 0) => {
      if (latest.current.reduceMotion) {
        offset.setValue(0);

        return;
      }

      Animated.spring(offset, {
        toValue: 0,
        velocity: speed * 1000,
        ...toSpringPhysics(SHEET_RETURN_SPRING),
        useNativeDriver: true,
      }).start();
    };

    const finishClosing = () => {
      latest.current.closeSheet();
      requestAnimationFrame(() => {
        // The app kept it open, for example while a form is being saved.
        if (latest.current.isOpen) {
          settle();
        }
      });
    };

    const close = (speed: number) => {
      if (latest.current.reduceMotion) {
        finishClosing();

        return;
      }

      Animated.spring(offset, {
        toValue: latest.current.height,
        velocity: speed * 1000,
        ...toSpringPhysics(SHEET_CLOSE_SPRING),
        // Off the screen the last slow part is invisible, so it must not delay the close.
        restDisplacementThreshold: 1,
        restSpeedThreshold: 100,
        useNativeDriver: true,
      }).start(({ finished }) => finished && finishClosing());
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        grabbedAt = 0;
        // It may still be moving: take it from where it is.
        offset.stopAnimation(position => {
          grabbedAt = position;
        });
      },
      onPanResponderMove: ({ nativeEvent }, { dy }) => {
        movedAt = nativeEvent.timestamp;
        offset.setValue(getSheetOffset(grabbedAt + dy));
      },
      onPanResponderRelease: ({ nativeEvent }, { dy, vy }) => {
        // React Native reports the last movement's speed however long the finger then rested.
        const speed = nativeEvent.timestamp - movedAt > SHEET_DRAG.flickWindow ? 0 : vy;
        const isClosing = shouldCloseSheet({
          offset: grabbedAt + dy,
          velocity: speed,
          height: latest.current.height,
        });

        if (isClosing && dy > SHEET_DRAG.slop) {
          close(speed);
        } else {
          settle(speed);
        }
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderTerminate: () => settle(),
    }).panHandlers;
  }, [offset]);

  const backdropOpacity = offset.interpolate({
    inputRange: [0, Math.max(height, 1)],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const measureSheet = (event: LayoutChangeEvent) => setHeight(event.nativeEvent.layout.height);

  return { offset, backdropOpacity, measureSheet, panHandlers };
};

// The drawer's slide in and out, and dragging it closed. Shared by the navigation drawer and
// `SideSheet`.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';
import { dragProgress, isCloseSwipe, shouldCloseOnRelease } from './drawerSwipe';

/** Drives the slide, and keeps the modal mounted until the way out has finished. */
export const useDrawerTransition = (isOpen: boolean) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [isMounted, setIsMounted] = useState(isOpen);

  if (isOpen && !isMounted) {
    setIsMounted(true);
  }

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (reduceMotion) {
      progress.setValue(isOpen ? 1 : 0);
      setIsMounted(isOpen);

      return;
    }

    const animation = Animated.timing(progress, {
      toValue: isOpen ? 1 : 0,
      duration: isOpen ? theme.duration.slow : theme.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished && !isOpen) {
        setIsMounted(false);
      }
    });

    return () => animation.stop();
  }, [isOpen, isMounted, reduceMotion, progress, theme.duration.base, theme.duration.slow]);

  return { isMounted, progress, reduceMotion };
};

/**
 * Dragging the open drawer back toward the start edge: it follows the finger, and on release it
 * closes when dragged past a third of its width or flicked, or slides back open.
 */
export const useCloseDrag = (options: {
  progress: Animated.Value;
  width: number;
  isRtl: boolean;
  reduceMotion: boolean;
  onClose: () => void;
}) => {
  const theme = useTheme();
  const latest = useRef({ ...options, duration: theme.duration.base });
  latest.current = { ...options, duration: theme.duration.base };

  return useMemo(() => {
    const reopen = () => {
      const { progress, reduceMotion, duration } = latest.current;

      if (reduceMotion) {
        progress.setValue(1);

        return;
      }

      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    };

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        isCloseSwipe({ dx: g.dx, dy: g.dy, isRtl: latest.current.isRtl }),
      onPanResponderGrant: () => latest.current.progress.stopAnimation(),
      onPanResponderMove: (_, g) => {
        const { progress, isRtl, width } = latest.current;
        progress.setValue(dragProgress({ dx: g.dx, isRtl, width }));
      },
      onPanResponderRelease: (_, g) => {
        const { isRtl, width, onClose } = latest.current;

        if (shouldCloseOnRelease({ dx: g.dx, vx: g.vx, isRtl, width })) {
          onClose();

          return;
        }
        reopen();
      },
      onPanResponderTerminate: reopen,
    }).panHandlers;
  }, []);
};

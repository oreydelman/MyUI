import { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PointerEvent,
} from 'react-native';

import {
  addDragToTilt,
  FLAT_TILT,
  type Tilt,
  TILT_DEFAULTS,
  TILT_PERSPECTIVE,
  type TiltOptions,
  tiltTowardPoint,
} from '../../core/hooks/tilt';
import { useReducedMotion } from './useReducedMotion';

const SETTLE_MS = 450;
const PRESS_MS = 120;

interface Size {
  width: number;
  height: number;
}

const toDegrees = (value: Animated.Value) =>
  value.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });

/**
 * Tilts a view in 3D toward the mouse (in a browser or on a computer), and with a press or drag on
 * touch, then settles it back. Spread `handlers` on a still parent, which also measures the size,
 * and put `style` on the view that tilts.
 *
 * @example
 * const { style, handlers } = useTilt();
 * return (
 *   <View {...handlers}>
 *     <Animated.View style={[styles.card, style]}>…</Animated.View>
 *   </View>
 * );
 */
export const useTilt = (options: TiltOptions = {}) => {
  const reduceMotion = useReducedMotion();
  const [rotateX] = useState(() => new Animated.Value(0));
  const [rotateY] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const size = useRef<Size>({ width: 1, height: 1 });
  const drag = useRef<{ tilt: Tilt; dx: number; dy: number } | null>(null);
  const isOff = (options.isDisabled ?? false) || reduceMotion;
  const hoverDegrees = options.hoverDegrees ?? TILT_DEFAULTS.hoverDegrees;
  const dragDegrees = options.dragDegrees ?? TILT_DEFAULTS.dragDegrees;
  const dragDegreesPerWidth = options.dragDegreesPerWidth ?? TILT_DEFAULTS.dragDegreesPerWidth;
  const pressedScale = options.pressedScale ?? TILT_DEFAULTS.pressedScale;
  const isDraggable = options.isDraggable ?? TILT_DEFAULTS.isDraggable;

  return useMemo(() => {
    const animateTo = ({ x, y }: Tilt, toScale: number, duration: number) => {
      const easing = duration === SETTLE_MS ? Easing.out(Easing.exp) : Easing.out(Easing.quad);

      Animated.parallel(
        [
          Animated.timing(rotateX, { toValue: x, duration, easing, useNativeDriver: true }),
          Animated.timing(rotateY, { toValue: y, duration, easing, useNativeDriver: true }),
          Animated.timing(scale, { toValue: toScale, duration, easing, useNativeDriver: true }),
        ],
        { stopTogether: false }
      ).start();
    };

    const settle = () => animateTo(FLAT_TILT, 1, SETTLE_MS);

    const tiltAt = (locationX: number, locationY: number, degrees: number) =>
      tiltTowardPoint(locationX / size.current.width, locationY / size.current.height, degrees);

    const startDrag = (event: GestureResponderEvent) => {
      const { locationX, locationY } = event.nativeEvent;

      drag.current = { tilt: tiltAt(locationX, locationY, hoverDegrees), dx: 0, dy: 0 };
      animateTo(drag.current.tilt, pressedScale, PRESS_MS);
    };

    const followDrag = (dx: number, dy: number) => {
      const current = drag.current;

      if (!current) {
        return;
      }

      current.tilt = addDragToTilt(
        current.tilt,
        { x: dx - current.dx, y: dy - current.dy },
        dragDegreesPerWidth / size.current.width,
        dragDegrees
      );
      current.dx = dx;
      current.dy = dy;
      rotateX.setValue(current.tilt.x);
      rotateY.setValue(current.tilt.y);
    };

    const endDrag = () => {
      drag.current = null;
      settle();
    };

    const panHandlers = PanResponder.create({
      onStartShouldSetPanResponder: () => !isOff && isDraggable,
      onMoveShouldSetPanResponder: () => !isOff && isDraggable,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: startDrag,
      onPanResponderMove: (_, gesture) => followDrag(gesture.dx, gesture.dy),
      onPanResponderRelease: endDrag,
      onPanResponderTerminate: endDrag,
    }).panHandlers;

    const followMouse = (event: PointerEvent) => {
      const { pointerType, offsetX, offsetY } = event.nativeEvent;

      if (isOff || drag.current || pointerType !== 'mouse') {
        return;
      }

      animateTo(tiltAt(offsetX, offsetY, hoverDegrees), 1, SETTLE_MS);
    };

    // A view only hears the mouse while it is over it, so native always tilts as `hoverScope: 'element'`.
    const leaveMouse = () => {
      if (!drag.current) {
        settle();
      }
    };

    const measure = (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;

      size.current = { width: Math.max(width, 1), height: Math.max(height, 1) };
    };

    return {
      style: {
        transform: [
          { perspective: TILT_PERSPECTIVE },
          { rotateX: toDegrees(rotateX) },
          { rotateY: toDegrees(rotateY) },
          { scale },
        ],
      },
      handlers: {
        ...panHandlers,
        onLayout: measure,
        onPointerMove: followMouse,
        onPointerLeave: leaveMouse,
      },
    };
  }, [
    isOff,
    hoverDegrees,
    dragDegrees,
    dragDegreesPerWidth,
    pressedScale,
    isDraggable,
    rotateX,
    rotateY,
    scale,
  ]);
};

import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  PanResponder,
  type PanResponderGestureState,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { toSpringPhysics } from '../../core/motion/spring';
import {
  getSwipeOffset,
  isSwipeArmed,
  shouldDeleteOnRelease,
  SWIPE_DELETE,
  SWIPE_RETURN_SPRING,
} from '../../core/motion/swipeDelete';
import { rowExit, swipeDeleteColor, swipeDeleteTextColor } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

const RETURN_SPRING = toSpringPhysics(SWIPE_RETURN_SPRING);
// How long the list has to drop a deleted row before the row takes its place again.
const RESTORE_DELAY = 400;
// Movement before a touch counts as a swipe rather than a tap or a scroll.
const SLOP = 10;

export interface SwipeToDeleteProps extends Omit<ViewProps, 'children'> {
  children: ReactNode;
  onDelete: () => void;
  /** True when `onDelete` asks first, so the row returns to its place instead of leaving. */
  opensConfirmation?: boolean;
  /** Defaults to the `swipeToDelete` label. */
  label?: string;
  disabled?: boolean;
}

/**
 * Drag or flick a row toward the reading start to delete it. The row follows the finger, slides out
 * and closes its gap, then calls `onDelete`; if the row is still in the list after that, it returns.
 * Screen readers get a "delete" action instead.
 * A touch shortcut: also offer a visible delete action, and pair it with `UndoSnackbar`.
 *
 * @example
 * <SwipeToDelete onDelete={() => remove(id)}><ListRow title="Milk" /></SwipeToDelete>
 */
export const SwipeToDelete = ({
  children,
  onDelete,
  opensConfirmation = false,
  label,
  disabled = false,
  style,
  ...props
}: SwipeToDeleteProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const reduceMotion = useReducedMotion();
  const [x] = useState(() => new Animated.Value(0));
  const [height] = useState(() => new Animated.Value(0));
  const [isClosing, setIsClosing] = useState(false);
  const [isArmed, setIsArmed] = useState(false);
  const rowSize = useRef({ width: 0, height: 0 });
  const restoreTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onDeleteRef = useRef(onDelete);
  // Touch coordinates and transforms are physical, so the direction is mirrored by hand.
  const sign = theme.direction === 'rtl' ? 1 : -1;
  const text = label ?? labels.swipeToDelete;

  useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);

  useEffect(() => () => clearTimeout(restoreTimer.current), []);

  const responder = useMemo(() => {
    const inMs = (ms: number) => (reduceMotion ? 0 : ms);

    const returnToPlace = () => {
      if (reduceMotion) {
        x.setValue(0);

        return;
      }

      Animated.spring(x, { toValue: 0, ...RETURN_SPRING, useNativeDriver: true }).start();
    };

    const restoreIfStillListed = () => {
      restoreTimer.current = setTimeout(() => {
        x.setValue(0);
        setIsClosing(false);
      }, RESTORE_DELAY);
    };

    const closeGap = () => {
      height.setValue(rowSize.current.height);
      setIsClosing(true);
      Animated.timing(height, {
        toValue: 0,
        duration: inMs(rowExit.closeDuration),
        // Height can't be driven natively.
        useNativeDriver: false,
      }).start(() => {
        onDeleteRef.current();
        restoreIfStillListed();
      });
    };

    const leaveList = () =>
      Animated.timing(x, {
        toValue: sign * rowSize.current.width,
        duration: inMs(rowExit.slideDuration),
        useNativeDriver: true,
      }).start(closeGap);

    let movedAt = 0;

    const finishSwipe = (
      { nativeEvent }: GestureResponderEvent,
      { dx, vx }: PanResponderGestureState
    ) => {
      // React Native reports the last movement's speed however long the finger then rested.
      const hasRested = nativeEvent.timestamp - movedAt > SWIPE_DELETE.flickWindow;

      const isDeleted = shouldDeleteOnRelease({
        travel: dx * sign,
        speed: hasRested ? 0 : vx * sign,
        rowWidth: rowSize.current.width,
      });

      if (isDeleted && !opensConfirmation) {
        leaveList();

        return;
      }

      returnToPlace();

      if (isDeleted) {
        onDeleteRef.current();
      }
    };

    const isSwipe = (_: unknown, { dx, dy }: PanResponderGestureState) =>
      !disabled && dx * sign > SLOP && Math.abs(dx) > Math.abs(dy) * 1.5;

    return PanResponder.create({
      // Capture, so a pressable row gives up the touch once it turns into a swipe.
      onMoveShouldSetPanResponderCapture: isSwipe,
      onMoveShouldSetPanResponder: isSwipe,
      onPanResponderMove: ({ nativeEvent }, { dx }) => {
        movedAt = nativeEvent.timestamp;
        x.setValue(sign * getSwipeOffset(dx * sign));
        setIsArmed(isSwipeArmed(dx * sign, rowSize.current.width));
      },
      onPanResponderRelease: finishSwipe,
      onPanResponderTerminate: returnToPlace,
      // A scroll view must not take the touch back mid-swipe.
      onPanResponderTerminationRequest: () => false,
    });
  }, [x, height, sign, disabled, opensConfirmation, reduceMotion]);

  const runAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === 'delete' && !disabled) {
      onDelete();
    }
  };

  const measureRow = ({ nativeEvent }: LayoutChangeEvent) => {
    if (!isClosing) {
      rowSize.current = nativeEvent.layout;
    }
  };

  return (
    <Animated.View
      {...props}
      testID="swipe-row"
      onLayout={measureRow}
      style={[styles.root, style, isClosing && { height }]}
    >
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.backdrop,
          {
            gap: theme.spacing(0.5),
            paddingHorizontal: theme.spacing(2),
            backgroundColor: swipeDeleteColor,
            opacity: x.interpolate({
              inputRange: sign === 1 ? [0, 1] : [-1, 0],
              outputRange: sign === 1 ? [0, 1] : [1, 0],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <View style={isArmed && styles.armedIcon}>
          <Icon icon="trash-outline" color={swipeDeleteTextColor} />
        </View>
        <AppText
          variant="caption"
          weight="medium"
          color={swipeDeleteTextColor}
          style={styles.label}
        >
          {text}
        </AppText>
      </Animated.View>
      <Animated.View
        testID="swipe-content"
        accessible
        accessibilityActions={disabled ? [] : [{ name: 'delete', label: text }]}
        onAccessibilityAction={runAction}
        {...responder.panHandlers}
        style={{ transform: [{ translateX: x }] }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { overflow: 'hidden', alignSelf: 'stretch', flexShrink: 0 },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  armedIcon: { transform: [{ scale: 1.3 }] },
  label: { fontSize: 11 },
});

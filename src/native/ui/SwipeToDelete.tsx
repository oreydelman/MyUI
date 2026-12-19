import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  type AccessibilityActionEvent,
  Animated,
  PanResponder,
  type PanResponderGestureState,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { swipeDeleteColor, swipeDeleteTextColor } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

const REVEAL = 150;
const DELETE_THRESHOLD = 200;
// Movement before a touch counts as a swipe rather than a tap or a scroll.
const SLOP = 10;

export interface SwipeToDeleteProps extends Omit<ViewProps, 'children'> {
  children: ReactNode;
  onDelete: () => void;
  /** Defaults to the `swipeToDelete` label. */
  label?: string;
  disabled?: boolean;
}

/**
 * Drag a row toward the reading start to delete it. Screen readers get a "delete" action instead.
 * A touch shortcut: also offer a visible delete action, and pair it with `UndoSnackbar`.
 *
 * @example
 * <SwipeToDelete onDelete={() => remove(id)}><ListRow title="Milk" /></SwipeToDelete>
 */
export const SwipeToDelete = ({
  children,
  onDelete,
  label,
  disabled = false,
  style,
  ...props
}: SwipeToDeleteProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const reduceMotion = useReducedMotion();
  const [x] = useState(() => new Animated.Value(0));
  const onDeleteRef = useRef(onDelete);
  // Touch coordinates and transforms are physical, so the direction is mirrored by hand.
  const sign = theme.direction === 'rtl' ? 1 : -1;
  const text = label ?? labels.swipeToDelete;

  useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);

  const responder = useMemo(() => {
    const settle = (shouldDelete: boolean) => {
      Animated.timing(x, {
        toValue: 0,
        duration: reduceMotion ? 0 : theme.duration.base,
        useNativeDriver: true,
      }).start(() => {
        if (shouldDelete) {
          onDeleteRef.current();
        }
      });
    };
    const isSwipe = (_: unknown, { dx, dy }: PanResponderGestureState) =>
      !disabled && dx * sign > SLOP && Math.abs(dx) > Math.abs(dy) * 1.5;

    return PanResponder.create({
      // Capture, so a pressable row gives up the touch once it turns into a swipe.
      onMoveShouldSetPanResponderCapture: isSwipe,
      onMoveShouldSetPanResponder: isSwipe,
      onPanResponderMove: (_, { dx }) =>
        x.setValue(sign * Math.min(Math.max(dx * sign, 0), REVEAL)),
      onPanResponderRelease: (_, { dx }) => settle(dx * sign > DELETE_THRESHOLD),
      onPanResponderTerminate: () => settle(false),
      // A scroll view must not take the touch back mid-swipe.
      onPanResponderTerminationRequest: () => false,
    });
  }, [x, sign, disabled, reduceMotion, theme.duration.base]);

  const runAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === 'delete' && !disabled) {
      onDelete();
    }
  };

  return (
    <View {...props} style={[styles.root, style]}>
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
              inputRange: sign === 1 ? [0, REVEAL] : [-REVEAL, 0],
              outputRange: sign === 1 ? [0, 1] : [1, 0],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <Icon icon="trash-outline" color={swipeDeleteTextColor} />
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
    </View>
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
  label: { fontSize: 11 },
});

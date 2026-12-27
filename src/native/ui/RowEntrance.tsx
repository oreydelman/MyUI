import { type ReactNode, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { rowEntrance } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';
import { resolveThemeColor } from '../theme/createNativeTheme';

export interface RowEntranceProps extends Omit<ViewProps, 'children'> {
  /** True for a row the user just added. Rows that load with the list should not animate. */
  isNew: boolean;
  children: ReactNode;
}

/**
 * Opens a space in a list for a row that was just added, with a tint that fades. Give the row a
 * stable `key`; it animates once, when it mounts.
 *
 * @example
 * <RowEntrance key={item.id} isNew={item.id === addedId}><ListRow title={item.name} /></RowEntrance>
 */
export const RowEntrance = ({ isNew, children, style, ...props }: RowEntranceProps) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [height] = useState(() => new Animated.Value(0));
  const [tint] = useState(() => new Animated.Value(isNew ? rowEntrance.tintOpacity : 0));
  const [isOpening, setIsOpening] = useState(isNew);
  const hasStarted = useRef(false);

  const openToContent = ({ nativeEvent }: LayoutChangeEvent) => {
    if (!isNew || hasStarted.current) {
      return;
    }

    hasStarted.current = true;

    if (reduceMotion) {
      tint.setValue(0);
      setIsOpening(false);

      return;
    }

    // The height drops back to the content's own once open, so later changes still fit.
    Animated.timing(height, {
      toValue: nativeEvent.layout.height,
      duration: rowEntrance.duration,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: false,
    }).start(() => setIsOpening(false));
    Animated.timing(tint, {
      toValue: 0,
      delay: rowEntrance.duration,
      duration: rowEntrance.tintDuration - rowEntrance.duration,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View {...props} style={[styles.root, style, isOpening && { height }]}>
      <View
        testID="entrance-content"
        onLayout={openToContent}
        // Out of the flow while opening, so it is measured at its full height.
        style={isOpening && styles.measured}
      >
        {children}
      </View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            pointerEvents: 'none',
            backgroundColor: resolveThemeColor(theme, 'primary'),
            opacity: tint,
          },
        ]}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: { overflow: 'hidden', alignSelf: 'stretch', flexShrink: 0 },
  measured: { position: 'absolute', top: 0, start: 0, end: 0 },
});

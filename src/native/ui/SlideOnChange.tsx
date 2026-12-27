import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, type ViewProps } from 'react-native';

import { slideIn } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';

export interface SlideOnChangeProps extends Omit<ViewProps, 'children'> {
  /** Where the content sits in its order, such as a month's number. Higher is further ahead. */
  position: number;
  children: ReactNode;
}

/**
 * Slides its content in from the side it comes from when `position` changes: from the reading end
 * when moving ahead, from the start when moving back. The content is not remounted.
 *
 * @example
 * <SlideOnChange position={year * 12 + month}><MonthSummary /></SlideOnChange>
 */
export const SlideOnChange = ({ position, children, style, ...props }: SlideOnChangeProps) => {
  const { direction } = useTheme();
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));
  const [startOffset, setStartOffset] = useState(0);
  const shownPosition = useRef(position);
  const isRtl = direction === 'rtl';

  useEffect(() => {
    const isAhead = position > shownPosition.current;
    const hasMoved = position !== shownPosition.current;

    shownPosition.current = position;

    if (!hasMoved || reduceMotion) {
      return;
    }

    // Transforms are physical, so the direction is mirrored by hand.
    setStartOffset(slideIn.distance * (isAhead ? 1 : -1) * (isRtl ? -1 : 1));
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: slideIn.duration,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [position, isRtl, reduceMotion, progress]);

  return (
    <View {...props} style={[{ overflow: 'hidden' }, style]}>
      <Animated.View
        testID="slide-content"
        style={{
          opacity: progress,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [startOffset, 0],
              }),
            },
          ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
};

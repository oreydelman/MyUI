import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type LayoutRectangle,
  Pressable,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { duration } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';

export interface SegmentedOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface SegmentedToggleProps<TValue extends string> extends Omit<ViewProps, 'children'> {
  options: SegmentedOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
}

/**
 * A view switch (range, sort, layout) with 2–4 short options. Not a form field.
 *
 * @example
 * <SegmentedToggle ariaLabel="Range" value={range} onChange={setRange}
 *   options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
 */
export const SegmentedToggle = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  style,
  ...props
}: SegmentedToggleProps<TValue>) => {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const [layouts, setLayouts] = useState<Partial<Record<string, LayoutRectangle>>>({});
  const target = layouts[value];
  const left = useRef(new Animated.Value(0)).current;
  const width = useRef(new Animated.Value(0)).current;
  // The first placement is where the highlight starts: it does not slide in from the edge.
  const isPlaced = useRef(false);

  useEffect(() => {
    if (!target) {
      return;
    }

    if (!isPlaced.current || reduced) {
      isPlaced.current = true;
      left.setValue(target.x);
      width.setValue(target.width);

      return;
    }

    const slide = (node: Animated.Value, toValue: number) =>
      Animated.timing(node, {
        toValue,
        duration: duration.base,
        easing: Easing.inOut(Easing.ease),
        // Width cannot run on the native driver, and both have to move together.
        useNativeDriver: false,
      });

    Animated.parallel([slide(left, target.x), slide(width, target.width)]).start();
  }, [target, reduced, left, width]);

  const highlight = alpha(theme.colors.primary.main, 0.16);

  return (
    <View
      accessibilityLabel={ariaLabel}
      {...props}
      style={[
        styles.track,
        {
          gap: theme.spacing(0.5),
          padding: theme.spacing(0.5),
          borderRadius: theme.radius.row,
          backgroundColor: alpha(theme.colors.text.secondary, 0.08),
        },
        style,
      ]}
    >
      {target ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            // Measured positions are physical, so this is `left` in both directions.
            left,
            width,
            top: target.y,
            height: target.height,
            borderRadius: theme.radius.control,
            backgroundColor: highlight,
          }}
        />
      ) : null}
      {options.map(option => {
        const isSelected = value === option.value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.value)}
            onLayout={({ nativeEvent: { layout } }) =>
              setLayouts(current => ({ ...current, [option.value]: layout }))
            }
            style={[
              styles.segment,
              {
                minHeight: theme.sizes.touchTarget,
                minWidth: theme.sizes.touchTarget,
                paddingHorizontal: theme.spacing(1.5),
                borderRadius: theme.radius.control,
                // Until the segments are measured, the selected one carries the highlight itself.
                backgroundColor: isSelected && !target ? highlight : 'transparent',
              },
            ]}
          >
            <AppText
              variant="body2"
              weight="semibold"
              color={isSelected ? 'primary' : 'text.secondary'}
              numberOfLines={1}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  track: { flexDirection: 'row', alignSelf: 'flex-start' },
  segment: { alignItems: 'center', justifyContent: 'center' },
});

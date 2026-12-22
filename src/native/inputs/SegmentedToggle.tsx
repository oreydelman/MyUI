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
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';

const MIN_OPTION_WIDTH = 72;

export interface SegmentedOption<TValue extends string> {
  value: TValue;
  /** Also the option's accessible name when only the icon shows. */
  label: string;
  /** Shown before the label, or alone with `iconOnly`. */
  icon?: IconSource;
  /** Shows only the icon; the label stays the accessible name. */
  iconOnly?: boolean;
}

export interface SegmentedToggleProps<TValue extends string> extends Omit<ViewProps, 'children'> {
  options: SegmentedOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
  /** Give every option the width of the longest one. */
  equalWidth?: boolean;
}

/**
 * A view switch (range, sort, layout) with a few short options, as words or icons. Not a form
 * field.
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
  equalWidth = false,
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
        const isIconOnly = Boolean(option.iconOnly && option.icon);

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
                // A very short label ("Or") still gets an option that looks like the others; an
                // icon alone gets a square.
                minWidth: isIconOnly ? theme.sizes.touchTarget : MIN_OPTION_WIDTH,
                paddingHorizontal: theme.spacing(isIconOnly ? 0.75 : 1.5),
                borderRadius: theme.radius.control,
                // Until the segments are measured, the selected one carries the highlight itself.
                backgroundColor: isSelected && !target ? highlight : 'transparent',
              },
            ]}
          >
            {/* Every label, with no height: each segment is then as wide as the longest. */}
            {equalWidth ? (
              <View aria-hidden style={styles.sizer}>
                {options.map(other => (
                  <AppText key={other.value} variant="body2" weight="semibold" numberOfLines={1}>
                    {other.label}
                  </AppText>
                ))}
              </View>
            ) : null}
            <View style={[styles.content, { gap: theme.spacing(0.75) }]}>
              {option.icon ? (
                <Icon
                  icon={option.icon}
                  size={20}
                  color={isSelected ? 'primary' : 'text.secondary'}
                />
              ) : null}
              {isIconOnly ? null : (
                <AppText
                  variant="body2"
                  weight="semibold"
                  color={isSelected ? 'primary' : 'text.secondary'}
                  numberOfLines={1}
                >
                  {option.label}
                </AppText>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  track: { flexDirection: 'row', alignSelf: 'flex-start' },
  segment: { alignItems: 'center', justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center' },
  sizer: { height: 0, overflow: 'hidden', opacity: 0, alignItems: 'center' },
});

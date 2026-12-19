import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type Ref,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { toggleThumbDuration } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';
import { FieldMessage, type FieldProps } from './field';

export interface ToggleOption<TValue extends string = string> {
  value: TValue;
  label: string;
  icon?: IconSource;
  /** Color of the thumb and text while selected. Defaults to `primary`. */
  color?: ThemeColor;
}

export interface ToggleGroupProps<TValue extends string = string> extends FieldProps {
  /** Two to four choices. */
  options: ToggleOption<TValue>[];
  value: TValue | null | undefined;
  onChange: (value: TValue) => void;
  /** Shown as selected while `value` is empty. */
  defaultValue?: TValue;
  disabled?: boolean;
}

const INSET = 4;
const BORDER = 1;

const ToggleGroupBase = <TValue extends string>(
  {
    options,
    value,
    onChange,
    defaultValue,
    disabled = false,
    label,
    error,
    helperText,
    containerStyle,
  }: ToggleGroupProps<TValue>,
  ref: ForwardedRef<ComponentRef<typeof View>>
) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const shown = value ?? defaultValue;
  const selectedIndex = options.findIndex(option => option.value === shown);
  const selectedColor = resolveThemeColor(theme, options[selectedIndex]?.color ?? 'primary');
  const [width, setWidth] = useState(0);
  const thumbWidth = Math.max(width - 2 * (INSET + BORDER), 0) / Math.max(options.length, 1);
  // Transforms are not mirrored with the layout, so the thumb travels the other way in RTL.
  const step = theme.direction === 'rtl' ? -thumbWidth : thumbWidth;
  const [offset] = useState(() => new Animated.Value(0));
  const previous = useRef({ index: -1, step: 0 });

  useEffect(() => {
    const target = Math.max(selectedIndex, 0) * step;
    // Only a change of selection slides; the first placement and resizes jump.
    const isSlide =
      previous.current.index >= 0 &&
      previous.current.index !== selectedIndex &&
      previous.current.step === step;

    previous.current = { index: selectedIndex, step };

    if (reduceMotion || !isSlide) {
      offset.setValue(target);

      return;
    }

    const animation = Animated.timing(offset, {
      toValue: target,
      duration: toggleThumbDuration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [offset, selectedIndex, step, reduceMotion]);

  return (
    <View ref={ref} style={containerStyle}>
      {Boolean(label) && (
        <AppText
          variant="caption"
          color={error ? 'error' : 'text.secondary'}
          style={{ marginBottom: theme.spacing(0.5) }}
        >
          {label}
        </AppText>
      )}
      <View
        testID="toggle-track"
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        style={[
          styles.track,
          {
            padding: INSET,
            borderWidth: BORDER,
            borderRadius: theme.radius.control,
            borderColor: error ? theme.colors.error.main : theme.colors.divider,
            backgroundColor: theme.colors.background.paper,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
      >
        {selectedIndex >= 0 && thumbWidth > 0 && (
          <Animated.View
            testID="toggle-thumb"
            style={[
              styles.thumb,
              {
                width: thumbWidth,
                borderRadius: theme.radius.control - 2,
                borderColor: selectedColor,
                backgroundColor: alpha(selectedColor, 0.12),
                transform: [{ translateX: offset }],
              },
            ]}
          />
        )}
        {options.map(option => {
          const isSelected = option.value === shown;
          const color = isSelected ? (option.color ?? 'primary') : 'text.secondary';

          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: isSelected, disabled }}
              disabled={disabled}
              onPress={() => {
                // Pressing the selected option again must not clear or re-report it.
                if (option.value !== value) {
                  onChange(option.value);
                }
              }}
              style={[
                styles.option,
                {
                  gap: theme.spacing(0.75),
                  paddingVertical: theme.spacing(0.5),
                  paddingHorizontal: theme.spacing(0.5),
                },
              ]}
            >
              {option.icon && <Icon icon={option.icon} size={18} color={color} />}
              <AppText
                variant="body2"
                weight={isSelected ? 'semibold' : 'medium'}
                color={color}
                numberOfLines={1}
                style={styles.label}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <FieldMessage error={error} helperText={helperText} />
    </View>
  );
};

/**
 * One value picked from 2–4 options, with a thumb that slides to the selection.
 *
 * @example
 * <ToggleGroup label="Priority" value={priority} onChange={setPriority}
 *   options={[{ value: 'low', label: 'Low' }, { value: 'high', label: 'High', color: 'error' }]} />
 */
export const ToggleGroup = forwardRef(ToggleGroupBase) as <TValue extends string = string>(
  props: ToggleGroupProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

const styles = StyleSheet.create({
  track: { flexDirection: 'row' },
  thumb: { position: 'absolute', top: INSET, bottom: INSET, start: INSET, borderWidth: 1 },
  option: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flexShrink: 1 },
});

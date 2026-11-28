import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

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
      {options.map(option => {
        const isSelected = value === option.value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              {
                minHeight: theme.sizes.touchTarget,
                minWidth: theme.sizes.touchTarget,
                paddingHorizontal: theme.spacing(1.5),
                borderRadius: theme.radius.control,
                backgroundColor: isSelected
                  ? alpha(theme.colors.primary.main, 0.16)
                  : 'transparent',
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

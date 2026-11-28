import { Pressable, StyleSheet, type ViewProps } from 'react-native';

import { Row } from '../layout';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

export interface FilterOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface FilterChipsProps<TValue extends string> extends Omit<ViewProps, 'children'> {
  options: FilterOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  /** Accessible name of the group. */
  ariaLabel?: string;
}

/**
 * A wrapping row of chips that filters a list by one status.
 *
 * @example
 * <FilterChips value={status} onChange={setStatus}
 *   options={[{ value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }]} />
 */
export const FilterChips = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  ...props
}: FilterChipsProps<TValue>) => {
  const theme = useTheme();

  return (
    <Row accessibilityLabel={ariaLabel} spacing={1} wrap {...props}>
      {options.map(option => {
        const isSelected = value === option.value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: isSelected }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.chip,
              {
                minHeight: theme.sizes.touchTarget,
                minWidth: theme.sizes.touchTarget,
                paddingHorizontal: theme.spacing(1.5),
                borderRadius: theme.radius.pill,
                borderColor: isSelected ? theme.colors.primary.main : theme.colors.divider,
                backgroundColor: isSelected ? theme.colors.primary.main : 'transparent',
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <AppText
              variant="body2"
              weight="medium"
              color={isSelected ? 'primary.contrastText' : 'text.primary'}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </Row>
  );
};

const styles = StyleSheet.create({
  chip: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});

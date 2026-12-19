import { type ComponentRef, forwardRef, type ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type View,
  type ViewStyle,
} from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { isolate } from './bidi';

export interface QuickPickChipProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  /** Secondary text after the label, such as a formatted amount. */
  trailing?: ReactNode;
  isActive?: boolean;
  startAdornment?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * A pill that applies a preset with one tap.
 *
 * @example
 * <QuickPickChip label="Milk" trailing="×2" onPress={() => addPreset('milk')} />
 */
export const QuickPickChip = forwardRef<ComponentRef<typeof View>, QuickPickChipProps>(
  ({ label, trailing, isActive = false, startAdornment, style, ...props }, ref) => {
    const theme = useTheme();

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        // Keeps the pill's size; only the pressable area grows to about 40.
        hitSlop={{ top: theme.spacing(0.5), bottom: theme.spacing(0.5) }}
        {...props}
        style={({ pressed }) => [
          styles.chip,
          {
            gap: theme.spacing(0.75),
            paddingHorizontal: theme.spacing(1.5),
            paddingVertical: theme.spacing(0.75),
            borderRadius: theme.radius.pill,
            borderColor: isActive
              ? theme.colors.primary.main
              : pressed
                ? theme.colors.text.disabled
                : theme.colors.divider,
            backgroundColor: isActive
              ? theme.colors.primary.main
              : pressed
                ? theme.colors.action.selected
                : theme.colors.action.hover,
          },
          style,
        ]}
      >
        {startAdornment}
        <AppText
          variant="body2"
          weight="medium"
          numberOfLines={1}
          color={isActive ? 'primary.contrastText' : 'text.primary'}
        >
          {label}
        </AppText>
        {typeof trailing === 'string' || typeof trailing === 'number' ? (
          <AppText
            variant="body2"
            numberOfLines={1}
            color={isActive ? 'primary.contrastText' : 'text.secondary'}
          >
            {isolate(trailing)}
          </AppText>
        ) : (
          trailing
        )}
      </Pressable>
    );
  }
);

QuickPickChip.displayName = 'QuickPickChip';

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, flexShrink: 0 },
});

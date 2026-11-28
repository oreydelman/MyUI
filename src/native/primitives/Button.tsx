import { type ComponentRef, forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { PaletteColorName } from '../theme/createNativeTheme';
import { AppText } from './AppText';
import { Icon, type IconSource } from './Icon';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: 'contained' | 'outlined' | 'text';
  color?: PaletteColorName;
  size?: 'small' | 'medium' | 'large';
  icon?: IconSource;
  /** Shows a spinner and blocks presses. */
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The standard button: `contained` for the primary action, `outlined` for cancel.
 *
 * @example
 * <Button label="Delete" color="error" onPress={remove} />
 */
export const Button = forwardRef<ComponentRef<typeof View>, ButtonProps>(
  (
    {
      label,
      variant = 'contained',
      color = 'primary',
      size = 'medium',
      icon,
      loading = false,
      fullWidth = false,
      disabled,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const tone = theme.colors[color];
    const isDisabled = Boolean(disabled) || loading;
    const isContained = variant === 'contained';
    const textColor = isDisabled
      ? theme.colors.action.disabled
      : isContained
        ? tone.contrastText
        : tone.main;

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        {...props}
        disabled={isDisabled}
        style={({ pressed }) => [
          styles.base,
          {
            minHeight: size === 'large' ? theme.sizes.buttonHeightLarge : theme.sizes.buttonHeight,
            borderRadius: theme.radius.button,
            paddingHorizontal: theme.spacing(variant === 'text' ? 1 : 2),
            gap: theme.spacing(1),
            borderWidth: variant === 'outlined' ? 1 : 0,
            borderColor: isDisabled ? theme.colors.divider : alpha(tone.main, 0.5),
            backgroundColor: isContained
              ? isDisabled
                ? theme.colors.action.disabledBackground
                : tone.main
              : pressed
                ? alpha(tone.main, 0.12)
                : 'transparent',
            opacity: pressed && isContained ? 0.85 : 1,
          },
          fullWidth && styles.fullWidth,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          icon && <Icon icon={icon} size={18} color={textColor} />
        )}
        <AppText variant="button" color={textColor} numberOfLines={1}>
          {label}
        </AppText>
      </Pressable>
    );
  }
);

Button.displayName = 'Button';

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fullWidth: { alignSelf: 'stretch' },
});

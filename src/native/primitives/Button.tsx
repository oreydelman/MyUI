import { type ComponentRef, forwardRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { press } from '../../core/theme/tokens';
import { usePress } from '../hooks/usePress';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { PaletteColorName } from '../theme/createNativeTheme';
import { AppText } from './AppText';
import { Icon, type IconSource } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
    const { isPressed, scaleStyle, pressHandlers } = usePress('control', {
      ...props,
      disabled: isDisabled,
    });

    return (
      <AnimatedPressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        {...props}
        {...pressHandlers}
        disabled={isDisabled}
        style={[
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
              : isPressed
                ? alpha(tone.main, 0.12)
                : 'transparent',
            opacity: isPressed && isContained ? press.brightness : 1,
          },
          fullWidth && styles.fullWidth,
          scaleStyle,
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
      </AnimatedPressable>
    );
  }
);

Button.displayName = 'Button';

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fullWidth: { alignSelf: 'stretch' },
});

import { type ComponentRef, forwardRef } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { ThemeColor } from '../theme/createNativeTheme';
import { Icon, type IconSource } from './Icon';

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: IconSource;
  /** Read by screen readers. */
  label: string;
  color?: ThemeColor;
  iconSize?: number;
  mirrorInRtl?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A 40×40 button that shows only an icon.
 *
 * @example
 * <IconButton icon="close" label="Close" onPress={close} />
 */
export const IconButton = forwardRef<ComponentRef<typeof View>, IconButtonProps>(
  (
    {
      icon,
      label,
      color = 'text.secondary',
      iconSize = 22,
      mirrorInRtl,
      disabled,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const size = theme.sizes.touchTarget;

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: Boolean(disabled) }}
        {...props}
        disabled={disabled}
        style={({ pressed }) => [
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? alpha(theme.colors.primary.main, 0.12) : 'transparent',
          },
          style,
        ]}
      >
        <Icon
          icon={icon}
          size={iconSize}
          color={disabled ? 'action.disabled' : color}
          mirrorInRtl={mirrorInRtl}
        />
      </Pressable>
    );
  }
);

IconButton.displayName = 'IconButton';

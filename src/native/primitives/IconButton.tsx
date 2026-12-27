import { type ComponentRef, forwardRef } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type View,
  type ViewStyle,
} from 'react-native';

import { usePress } from '../hooks/usePress';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { ThemeColor } from '../theme/createNativeTheme';
import { Icon, type IconSource } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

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
    const { isPressed, scaleStyle, pressHandlers } = usePress('control', {
      ...props,
      disabled,
    });

    return (
      <AnimatedPressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: Boolean(disabled) }}
        {...props}
        {...pressHandlers}
        disabled={disabled}
        style={[
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isPressed ? alpha(theme.colors.primary.main, 0.12) : 'transparent',
          },
          scaleStyle,
          style,
        ]}
      >
        <Icon
          icon={icon}
          size={iconSize}
          color={disabled ? 'action.disabled' : color}
          mirrorInRtl={mirrorInRtl}
        />
      </AnimatedPressable>
    );
  }
);

IconButton.displayName = 'IconButton';

import { type ComponentRef, forwardRef } from 'react';
import { View, type ViewProps } from 'react-native';

import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';

const FRAME_SIZES = {
  small: { frame: 28, icon: 16, radius: 'control' },
  medium: { frame: 40, icon: 20, radius: 'row' },
} as const;

export interface IconFrameProps extends Omit<ViewProps, 'children'> {
  icon?: IconSource;
  /** Theme color, or a color from app data. Defaults to a neutral tint. */
  color?: ThemeColor;
  size?: keyof typeof FRAME_SIZES;
}

/**
 * A tinted square holding one icon, used to identify rows and cards.
 *
 * @example
 * <IconFrame icon="paw-outline" color="success" />
 */
export const IconFrame = forwardRef<ComponentRef<typeof View>, IconFrameProps>(
  (
    { icon = 'shapes-outline', color = 'text.secondary', size = 'medium', style, ...props },
    ref
  ) => {
    const theme = useTheme();
    const resolved = resolveThemeColor(theme, color);
    const dimensions = FRAME_SIZES[size];

    return (
      <View
        ref={ref}
        {...props}
        style={[
          {
            width: dimensions.frame,
            height: dimensions.frame,
            borderRadius: theme.radius[dimensions.radius],
            backgroundColor: alpha(resolved, 0.125),
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          },
          style,
        ]}
      >
        <Icon icon={icon} size={dimensions.icon} color={resolved} />
      </View>
    );
  }
);

IconFrame.displayName = 'IconFrame';

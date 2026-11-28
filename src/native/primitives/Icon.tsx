import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { View } from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';

export type IoniconName = ComponentProps<typeof Ionicons>['name'];

/** An Ionicons name, or a function drawing any other icon at the given color and size. */
export type IconSource = IoniconName | ((props: { color: string; size: number }) => ReactNode);

export interface IconProps {
  icon: IconSource;
  size?: number;
  color?: ThemeColor;
  /** Flip a directional icon (back, chevron) in right-to-left layouts. */
  mirrorInRtl?: boolean;
}

/**
 * One icon in a theme color.
 *
 * @example
 * <Icon icon="home" color="primary" />
 */
export const Icon = ({ icon, size = 20, color = 'text.primary', mirrorInRtl }: IconProps) => {
  const theme = useTheme();
  const resolved = resolveThemeColor(theme, color);
  const isMirrored = mirrorInRtl && theme.direction === 'rtl';

  return (
    <View
      style={isMirrored ? { transform: [{ scaleX: -1 }] } : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {typeof icon === 'function' ? (
        icon({ color: resolved, size })
      ) : (
        <Ionicons name={icon} size={size} color={resolved} />
      )}
    </View>
  );
};

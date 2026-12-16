import { type ComponentRef, forwardRef, useContext } from 'react';
import type { View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { IconButton, type IconButtonProps } from '../primitives/IconButton';
import { ColorModeContext, useTheme } from '../theme/AppThemeProvider';
import { getCompactControlProps } from './compactControl';
import { DarkModeIcon, LightModeIcon } from './shellIcons';

export type ThemeToggleButtonProps = Omit<IconButtonProps, 'icon' | 'label' | 'onPress'>;

/**
 * Switches between dark and light. Use it inside an `AppThemeProvider`.
 *
 * @example
 * <ThemeToggleButton />
 */
export const ThemeToggleButton = forwardRef<ComponentRef<typeof View>, ThemeToggleButtonProps>(
  ({ style, ...props }, ref) => {
    const theme = useTheme();
    const colorMode = useContext(ColorModeContext);
    const labels = useLabels();

    if (!colorMode) {
      return null;
    }

    const compact = getCompactControlProps(theme, theme.sizes.topBarControl);

    return (
      <IconButton
        ref={ref}
        iconSize={20}
        hitSlop={compact.hitSlop}
        {...props}
        style={[compact.style, style]}
        icon={colorMode.mode === 'dark' ? LightModeIcon : DarkModeIcon}
        label={labels.toggleTheme}
        onPress={colorMode.toggleColorMode}
      />
    );
  }
);

ThemeToggleButton.displayName = 'ThemeToggleButton';

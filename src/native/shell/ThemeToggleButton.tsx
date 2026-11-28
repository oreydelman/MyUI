import { type ComponentRef, forwardRef, useContext } from 'react';
import type { View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { IconButton, type IconButtonProps } from '../primitives/IconButton';
import { ColorModeContext } from '../theme/AppThemeProvider';

export type ThemeToggleButtonProps = Omit<IconButtonProps, 'icon' | 'label' | 'onPress'>;

/**
 * Switches between dark and light. Use it inside an `AppThemeProvider`.
 *
 * @example
 * <ThemeToggleButton />
 */
export const ThemeToggleButton = forwardRef<ComponentRef<typeof View>, ThemeToggleButtonProps>(
  (props, ref) => {
    const colorMode = useContext(ColorModeContext);
    const labels = useLabels();

    if (!colorMode) {
      return null;
    }

    return (
      <IconButton
        ref={ref}
        iconSize={20}
        {...props}
        icon={colorMode.mode === 'dark' ? 'sunny' : 'moon'}
        label={labels.toggleTheme}
        onPress={colorMode.toggleColorMode}
      />
    );
  }
);

ThemeToggleButton.displayName = 'ThemeToggleButton';

import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import IconButton, { type IconButtonProps } from '@mui/material/IconButton';
import { useContext } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { ColorModeContext } from '../theme/colorModeContext';
import { mergeSx } from '../utils/sx';
import { getTopBarButtonStyle } from './topBarStyle';

export type ThemeToggleButtonProps = Omit<IconButtonProps, 'onClick' | 'children'>;

/**
 * Switches between dark and light. Renders nothing outside an `AppThemeProvider`.
 *
 * @example
 * <ThemeToggleButton />
 */
export const ThemeToggleButton = ({ sx, ...props }: ThemeToggleButtonProps) => {
  const colorMode = useContext(ColorModeContext);
  const labels = useLabels();

  if (!colorMode) {
    return null;
  }

  return (
    <IconButton
      size="small"
      aria-label={labels.toggleTheme}
      {...props}
      onClick={colorMode.toggleColorMode}
      sx={mergeSx(getTopBarButtonStyle, sx)}
    >
      {colorMode.mode === 'dark' ? (
        <LightModeIcon fontSize="small" />
      ) : (
        <DarkModeIcon fontSize="small" />
      )}
    </IconButton>
  );
};

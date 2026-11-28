import { createContext, useContext } from 'react';

import type { ColorMode } from './brand';

export interface ColorModeContextValue {
  mode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

export const ColorModeContext = createContext<ColorModeContextValue | null>(null);

/**
 * Reads and changes the color mode owned by `AppThemeProvider`.
 *
 * @example
 * const { mode, toggleColorMode } = useAppTheme();
 */
export const useAppTheme = (): ColorModeContextValue => {
  const context = useContext(ColorModeContext);

  if (!context) {
    throw new Error('useAppTheme must be used within an AppThemeProvider');
  }

  return context;
};

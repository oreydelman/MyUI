import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { I18nManager, StyleSheet, View } from 'react-native';

import type { ColorMode, CoreBrandPalette } from '../../core/theme/brand';
import { defaultBrand } from '../../core/theme/defaultBrand';
import { createNativeTheme, type NativeTheme, type NativeThemeFonts } from './createNativeTheme';
import { getDirectionProps } from './directionProps';

export interface ColorModeStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => unknown;
}

export interface AppThemeProviderProps {
  children: ReactNode;
  brand?: CoreBrandPalette;
  /**
   * Defaults to the platform's layout direction. On iOS and Android set that with
   * `I18nManager.forceRTL`; passing a different value here is only reliable on the web.
   */
  direction?: 'ltr' | 'rtl';
  fonts?: NativeThemeFonts;
  defaultMode?: ColorMode;
  /** Controls the mode from outside. Pair with `onModeChange`. */
  mode?: ColorMode;
  onModeChange?: (mode: ColorMode) => void;
  /** Persists the chosen mode, e.g. `AsyncStorage`. */
  storage?: ColorModeStorage;
  storageKey?: string;
}

export interface ColorModeContextValue {
  mode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
}

const ThemeContext = createContext<NativeTheme | null>(null);
export const ColorModeContext = createContext<ColorModeContextValue | null>(null);

/**
 * Supplies the theme and owns the color mode. Keep `brand`, `fonts` and `storage` stable.
 *
 * @example
 * <AppThemeProvider brand={brand} storage={AsyncStorage} storageKey="home:colorMode">
 *   <App />
 * </AppThemeProvider>
 */
export const AppThemeProvider = ({
  children,
  brand = defaultBrand,
  direction = I18nManager.isRTL ? 'rtl' : 'ltr',
  fonts,
  defaultMode = 'dark',
  mode: controlledMode,
  onModeChange,
  storage,
  storageKey = 'myui:colorMode',
}: AppThemeProviderProps) => {
  const [ownMode, setOwnMode] = useState<ColorMode>(defaultMode);
  const mode = controlledMode ?? ownMode;

  useEffect(() => {
    let isCurrent = true;

    const restore = async () => {
      try {
        const stored = await storage?.getItem(storageKey);

        if (isCurrent && (stored === 'light' || stored === 'dark')) {
          setOwnMode(stored);
        }
      } catch {
        // An unreadable store keeps the default mode.
      }
    };

    void restore();

    return () => {
      isCurrent = false;
    };
  }, [storage, storageKey]);

  const colorMode = useMemo(() => {
    const setColorMode = (next: ColorMode) => {
      setOwnMode(next);
      void Promise.resolve(storage?.setItem(storageKey, next)).catch(() => {});
      onModeChange?.(next);
    };

    return {
      mode,
      setColorMode,
      toggleColorMode: () => setColorMode(mode === 'dark' ? 'light' : 'dark'),
    };
  }, [mode, storage, storageKey, onModeChange]);

  const theme = useMemo(
    () => createNativeTheme(brand, mode, { direction, fonts }),
    [brand, mode, direction, fonts]
  );

  const { directionStyle, webProps } = getDirectionProps(direction);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <ThemeContext.Provider value={theme}>
        <View
          {...webProps}
          style={[
            styles.root,
            { backgroundColor: theme.colors.background.default },
            directionStyle,
          ]}
        >
          {children}
        </View>
      </ThemeContext.Provider>
    </ColorModeContext.Provider>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

/**
 * The active theme: colors, spacing, radii, typography and direction.
 *
 * @example
 * const theme = useTheme();
 * <View style={{ padding: theme.spacing(2), backgroundColor: theme.colors.background.paper }} />
 */
export const useTheme = (): NativeTheme => {
  const theme = useContext(ThemeContext);

  if (!theme) {
    throw new Error('useTheme must be used within an AppThemeProvider');
  }

  return theme;
};

/**
 * Reads and changes the color mode.
 *
 * @example
 * const { toggleColorMode } = useAppTheme();
 */
export const useAppTheme = (): ColorModeContextValue => {
  const context = useContext(ColorModeContext);

  if (!context) {
    throw new Error('useAppTheme must be used within an AppThemeProvider');
  }

  return context;
};

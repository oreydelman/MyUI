import createCache from '@emotion/cache';
import { CacheProvider } from '@emotion/react';
import CssBaseline from '@mui/material/CssBaseline';
import { type ThemeOptions, ThemeProvider } from '@mui/material/styles';
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

import { defaultBrand } from '../../core/theme/defaultBrand';
import type { BrandPalette, ColorMode } from './brand';
import { ColorModeContext } from './colorModeContext';
import { createAppTheme, type ThemeFonts } from './createAppTheme';

export interface AppThemeProviderProps {
  children: ReactNode;
  brand?: BrandPalette;
  /** Drive this from the app's language, e.g. `i18n.dir()`. */
  direction?: 'ltr' | 'rtl';
  /** Written to `<html lang>` when given. */
  lang?: string;
  /** `localStorage` key for the chosen mode. Use one per app: `'<app>:colorMode'`. */
  storageKey?: string;
  defaultMode?: ColorMode;
  /** Controls the mode from outside. Pair with `onModeChange`. */
  mode?: ColorMode;
  onModeChange?: (mode: ColorMode) => void;
  fonts?: ThemeFonts;
  themeOptions?: ThemeOptions;
  disableCssBaseline?: boolean;
}

// Node's ESM loader hands over this CommonJS package as `{ default: plugin }`; bundlers don't.
const stylisRtl = (rtlPlugin as unknown as { default?: typeof rtlPlugin }).default ?? rtlPlugin;

let rtlCache: ReturnType<typeof createCache> | undefined;
let ltrCache: ReturnType<typeof createCache> | undefined;

// Created on first use so that importing this module has no side effects.
const getEmotionCache = (direction: 'ltr' | 'rtl') => {
  if (direction === 'rtl') {
    rtlCache ??= createCache({ key: 'muirtl', stylisPlugins: [prefixer, stylisRtl] });

    return rtlCache;
  }

  ltrCache ??= createCache({ key: 'muiltr' });

  return ltrCache;
};

const readStoredMode = (storageKey: string, fallback: ColorMode): ColorMode => {
  try {
    const stored = window.localStorage.getItem(storageKey);

    return stored === 'light' || stored === 'dark' ? stored : fallback;
  } catch {
    return fallback;
  }
};

const storeMode = (storageKey: string, mode: ColorMode) => {
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    // Storage can be unavailable (private mode, quota). The mode then lasts for this session.
  }
};

/**
 * Owns color mode (persisted), text direction, the RTL style cache and `CssBaseline`.
 * `fonts` and `themeOptions` should be stable references.
 *
 * @example
 * <AppThemeProvider brand={brand} direction={i18n.dir()} storageKey="home:colorMode">
 *   <App />
 * </AppThemeProvider>
 */
export const AppThemeProvider = ({
  children,
  brand = defaultBrand,
  direction = 'ltr',
  lang,
  storageKey = 'myui:colorMode',
  defaultMode = 'dark',
  mode: controlledMode,
  onModeChange,
  fonts,
  themeOptions,
  disableCssBaseline = false,
}: AppThemeProviderProps) => {
  const [storedMode, setStoredMode] = useState(() => readStoredMode(storageKey, defaultMode));
  const mode = controlledMode ?? storedMode;

  const setColorMode = useCallback(
    (next: ColorMode) => {
      setStoredMode(next);
      storeMode(storageKey, next);
      onModeChange?.(next);
    },
    [storageKey, onModeChange]
  );

  const colorMode = useMemo(
    () => ({
      mode,
      setColorMode,
      toggleColorMode: () => setColorMode(mode === 'dark' ? 'light' : 'dark'),
    }),
    [mode, setColorMode]
  );

  const theme = useMemo(
    () => createAppTheme(brand, mode, { direction, fonts, themeOptions }),
    [brand, mode, direction, fonts, themeOptions]
  );

  useEffect(() => {
    document.documentElement.dir = direction;

    if (lang) {
      document.documentElement.lang = lang;
    }
  }, [direction, lang]);

  return (
    <ColorModeContext.Provider value={colorMode}>
      <CacheProvider value={getEmotionCache(direction)}>
        <ThemeProvider theme={theme}>
          {!disableCssBaseline && <CssBaseline />}
          {children}
        </ThemeProvider>
      </CacheProvider>
    </ColorModeContext.Provider>
  );
};

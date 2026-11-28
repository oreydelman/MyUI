import type { TextStyle } from 'react-native';

import type { BrandColor, ColorMode, CoreBrandPalette } from '../../core/theme/brand';
import { surfaces } from '../../core/theme/surfaces';
import { duration, radiusValues, sizes, SPACING_UNIT } from '../../core/theme/tokens';
import { alpha, contrastText } from './color';

export type FontWeightName = 'regular' | 'medium' | 'semibold' | 'bold';

/** Loaded font family names per weight. Android picks the file by family, not by `fontWeight`. */
export type NativeFontFamilies = Partial<Record<FontWeightName, string>>;

export interface NativeThemeFonts {
  ltr?: NativeFontFamilies;
  rtl?: NativeFontFamilies;
}

export type TypographyVariant =
  'h4' | 'h5' | 'h6' | 'subtitle1' | 'body1' | 'body2' | 'caption' | 'button';

export type PaletteColorName = 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info';

/** A palette name (`'success'`), a path (`'text.secondary'`) or a raw color from app data. */
export type ThemeColor = PaletteColorName | (string & {});

export interface NativeColors extends Record<PaletteColorName, Required<BrandColor>> {
  background: { default: string; paper: string };
  text: { primary: string; secondary: string; disabled: string };
  divider: string;
  action: {
    active: string;
    hover: string;
    selected: string;
    disabled: string;
    disabledBackground: string;
  };
  surface: { hairline: string; input: string; inputFocus: string };
  backdrop: string;
}

export interface NativeTheme {
  mode: ColorMode;
  direction: 'ltr' | 'rtl';
  colors: NativeColors;
  /** `spacing(2)` is 16. */
  spacing: (steps: number) => number;
  radius: typeof radiusValues;
  sizes: typeof sizes;
  duration: typeof duration;
  typography: Record<TypographyVariant, TextStyle>;
  /** `boxShadow` values for cards (1), raised surfaces (2) and floating ones (3). */
  shadows: { 1: string; 2: string; 3: string };
  /** The text style that selects a weight in the active font. */
  font: (weight: FontWeightName) => TextStyle;
}

export interface CreateNativeThemeOptions {
  direction?: 'ltr' | 'rtl';
  /** The package never loads fonts. Load them in the app, then name them here. */
  fonts?: NativeThemeFonts;
}

const WEIGHTS: Record<FontWeightName, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

const VARIANTS: Record<TypographyVariant, [number, number, FontWeightName]> = {
  h4: [30, 38, 'semibold'],
  h5: [24, 31, 'semibold'],
  h6: [20, 27, 'semibold'],
  subtitle1: [16, 24, 'regular'],
  body1: [16, 24, 'regular'],
  body2: [14, 20, 'regular'],
  caption: [12, 17, 'regular'],
  button: [14, 20, 'semibold'],
};

/**
 * Builds the native theme from the same brand palette the web theme uses.
 *
 * @example
 * const theme = createNativeTheme(defaultBrand, 'dark', { direction: 'rtl' });
 */
export const createNativeTheme = (
  brand: CoreBrandPalette,
  mode: ColorMode,
  { direction = 'ltr', fonts }: CreateNativeThemeOptions = {}
): NativeTheme => {
  const palette = brand[mode];
  const surface = surfaces[mode];
  const families = fonts?.[direction];

  const complete = (color: BrandColor): Required<BrandColor> => ({
    main: color.main,
    light: color.light ?? color.main,
    dark: color.dark ?? color.main,
    contrastText: color.contrastText ?? contrastText(color.main),
  });

  const font = (weight: FontWeightName): TextStyle => {
    const family = families?.[weight];

    // A weighted family file already carries its weight.
    return family ? { fontFamily: family } : { fontWeight: WEIGHTS[weight] };
  };

  const typography = Object.fromEntries(
    Object.entries(VARIANTS).map(([variant, [fontSize, lineHeight, weight]]) => [
      variant,
      { fontSize, lineHeight, ...font(weight) },
    ])
  ) as Record<TypographyVariant, TextStyle>;

  return {
    mode,
    direction,
    colors: {
      primary: complete(palette.primary),
      secondary: complete(palette.secondary),
      error: complete(palette.error),
      success: complete(palette.success),
      warning: complete(palette.warning),
      info: complete(palette.info),
      background: palette.background,
      text: palette.text,
      divider: palette.divider,
      action: {
        ...palette.action,
        hover: palette.action.hover ?? alpha(palette.primary.main, surface.hoverAlpha),
        selected: palette.action.selected ?? alpha(palette.primary.main, surface.selectedAlpha),
      },
      surface: {
        hairline: surface.hairline,
        input: surface.inputBg,
        inputFocus: surface.inputFocus,
      },
      backdrop: 'rgba(0, 0, 0, 0.5)',
    },
    spacing: steps => steps * SPACING_UNIT,
    radius: radiusValues,
    sizes,
    duration,
    typography,
    shadows: { 1: surface.shadow1, 2: surface.shadow2, 3: surface.shadow3 },
    font,
  };
};

/** Turns a {@link ThemeColor} into a concrete color. */
export const resolveThemeColor = (theme: NativeTheme, color: ThemeColor): string => {
  const [group, shade = 'main'] = color.split('.');
  const entry = (theme.colors as unknown as Record<string, unknown>)[group];

  if (typeof entry === 'string') {
    return entry;
  }

  if (entry && typeof entry === 'object') {
    const value = (entry as Record<string, unknown>)[shade];

    if (typeof value === 'string') {
      return value;
    }
  }

  return color;
};

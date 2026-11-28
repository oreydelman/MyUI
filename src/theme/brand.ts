import type { PaletteOptions } from '@mui/material/styles';

export type ColorMode = 'light' | 'dark';

export interface BrandColor {
  main: string;
  light?: string;
  dark?: string;
  contrastText?: string;
}

/** The colors one mode of a brand must provide. Everything else is derived by `createAppTheme`. */
export type ModePalette = Omit<PaletteOptions, 'mode' | 'action'> & {
  primary: BrandColor & { light: string; dark: string };
  secondary: BrandColor;
  error: BrandColor;
  success: BrandColor;
  warning: BrandColor;
  info: BrandColor;
  background: { default: string; paper: string };
  text: { primary: string; secondary: string; disabled: string };
  divider: string;
  action: {
    active: string;
    disabled: string;
    disabledBackground: string;
    /** Defaults to primary at 8% (dark) / 6% (light). */
    hover?: string;
    /** Defaults to primary at 12% (dark) / 10% (light). */
    selected?: string;
  };
};

/** The only thing a new app has to write: its colors for both modes. */
export type BrandPalette = Record<ColorMode, ModePalette>;

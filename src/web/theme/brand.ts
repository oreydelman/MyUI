import type { PaletteOptions } from '@mui/material/styles';

import type { ColorMode, CoreModePalette } from '../../core/theme/brand';

export type { BrandColor, ColorMode } from '../../core/theme/brand';

/** The shared brand colors, plus any other MUI palette option. */
export type ModePalette = Omit<PaletteOptions, keyof CoreModePalette | 'mode'> & CoreModePalette;

/** The only thing a new app has to write: its colors for both modes. */
export type BrandPalette = Record<ColorMode, ModePalette>;

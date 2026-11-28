import type { Theme } from '@mui/material/styles';

export type PaletteColorName = 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info';

/**
 * A palette name (`'success'`), a palette path (`'text.secondary'`), or a raw CSS color coming from
 * app data (for example a user-picked category color).
 */
export type ThemeColor = PaletteColorName | (string & {});

/** Turns a {@link ThemeColor} into a concrete CSS color, so it can be passed to `alpha()`. */
export const resolveThemeColor = (theme: Theme, color: ThemeColor): string => {
  const [group, shade = 'main'] = color.split('.');
  const entry = (theme.palette as unknown as Record<string, unknown>)[group];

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

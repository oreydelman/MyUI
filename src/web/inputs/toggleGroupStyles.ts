import { alpha, type SxProps, type Theme } from '@mui/material/styles';

import { toggleThumbDuration } from '../../core/theme/tokens';
import { easing, media, radius } from '../theme/tokens';
import { resolveThemeColor, type ThemeColor } from '../utils/color';

const slide = `${toggleThumbDuration}ms ${easing.standard}`;

export const getToggleGroupStyle =
  (color: ThemeColor, selectedIndex: number, optionCount: number): SxProps<Theme> =>
  theme => {
    const resolved = resolveThemeColor(theme, color);

    return {
      position: 'relative',
      p: 0.5,
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: radius.control,
      bgcolor: 'background.paper',
      overflow: 'hidden',
      // The sliding thumb. The RTL style plugin mirrors both `left` and `translateX`.
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 4,
        left: 4,
        width: `calc((100% - 8px) / ${optionCount})`,
        height: 'calc(100% - 8px)',
        borderRadius: '6px',
        bgcolor: alpha(resolved, 0.12),
        border: '1px solid',
        borderColor: resolved,
        opacity: selectedIndex < 0 ? 0 : 1,
        transform: `translateX(${Math.max(selectedIndex, 0) * 100}%)`,
        transition: `transform ${slide}, background-color ${slide}, border-color ${slide}`,
        [media.reducedMotion]: { transition: 'none' },
      },
    };
  };

export const getToggleButtonStyle =
  (color: ThemeColor): SxProps<Theme> =>
  theme => {
    const resolved = resolveThemeColor(theme, color);

    return {
      position: 'relative',
      zIndex: 1,
      flex: 1,
      minWidth: { xs: 0, sm: 118 },
      px: { xs: 0.5, sm: 2 },
      py: { xs: 0.5, sm: 0.75 },
      gap: 0.75,
      border: 0,
      textTransform: 'none',
      fontSize: { xs: '0.78rem', sm: '0.9rem' },
      fontWeight: 500,
      color: 'text.secondary',
      transition: `color ${slide}`,
      '&:hover': { bgcolor: 'transparent' },
      '&:not(:first-of-type)': { ml: 0 },
      '&.Mui-selected, &.Mui-selected:hover': {
        bgcolor: 'transparent',
        color: resolved,
        fontWeight: 600,
      },
    };
  };

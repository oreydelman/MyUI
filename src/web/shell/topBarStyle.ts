import { alpha, type Theme } from '@mui/material/styles';

import { sizes } from '../theme/tokens';

export const getTopBarStyle = (theme: Theme) => ({
  position: 'sticky',
  top: 0,
  zIndex: theme.zIndex.appBar,
  px: 2,
  height: sizes.topBarHeight,
  minHeight: sizes.topBarHeight,
  alignItems: 'center',
  backdropFilter: 'blur(20px)',
  backgroundColor: alpha(theme.palette.background.default, 0.8),
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
});

/** An icon button drawn smaller than a touch target, whose pressable area still is one. */
export const getCompactButtonStyle = (size: number) => ({
  width: size,
  height: size,
  minWidth: size,
  minHeight: size,
  flexShrink: 0,
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: `${(size - sizes.touchTarget) / 2}px`,
  },
});

export const getThemeToggleStyle = (theme: Theme) => ({
  ...getCompactButtonStyle(sizes.topBarControl),
  color: theme.palette.text.secondary,
  '&:hover': {
    color: theme.palette.text.primary,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
  },
});

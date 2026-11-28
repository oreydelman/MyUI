import { alpha, type Theme } from '@mui/material/styles';

import { sizes } from '../theme/tokens';

export const getTopBarStyle = (theme: Theme) => ({
  position: 'sticky',
  top: 0,
  zIndex: theme.zIndex.appBar,
  px: 2,
  height: sizes.headerHeight,
  minHeight: sizes.headerHeight,
  alignItems: 'center',
  backdropFilter: 'blur(20px)',
  backgroundColor: alpha(theme.palette.background.default, 0.8),
  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
});

export const getTopBarButtonStyle = (theme: Theme) => ({
  width: sizes.touchTarget,
  height: sizes.touchTarget,
  flexShrink: 0,
  color: theme.palette.text.secondary,
  '&:hover': {
    color: theme.palette.text.primary,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
  },
});

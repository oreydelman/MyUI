import type { SxProps, Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import type { CSSProperties } from 'react';

import { duration, easing, media, sizes } from '../../theme/tokens';

export const INDICATOR_INSET_BLOCK = 7;
export const INDICATOR_INSET_INLINE = 8;
const FAB_RAISE = 18;

const colorTransition = `color ${duration.base}ms ${easing.standard}`;

export const getContainerStyle = (): SxProps<Theme> => ({
  flexShrink: 0,
  borderTop: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
  overflow: 'visible',
  paddingBottom: 'env(safe-area-inset-bottom)',
  zIndex: theme => theme.zIndex.appBar,
});

export const getBarStyle = (): SxProps<Theme> => ({
  position: 'relative',
  height: sizes.bottomNavHeight,
  alignItems: 'stretch',
  overflow: 'visible',
});

// Grows from nothing to a full column, so the items share the bar evenly while there is no create
// button and make room for it when it appears.
export const centerSlotStyle: CSSProperties = {
  display: 'flex',
  flexShrink: 1,
  flexBasis: 0,
  minWidth: 0,
  alignItems: 'center',
  justifyContent: 'center',
};

export const getItemButtonStyle = (): SxProps<Theme> => ({
  flex: 1,
  minWidth: 0,
  height: '100%',
  borderRadius: 0,
});

export const getItemContentStyle = (): SxProps<Theme> => ({
  position: 'relative',
  zIndex: 1,
  minWidth: 0,
  maxWidth: '100%',
  px: 0.5,
  alignItems: 'center',
  justifyContent: 'center',
  gap: '2px',
});

export const getItemIconStyle = (isActive: boolean): SxProps<Theme> => ({
  fontSize: 24,
  color: isActive ? 'primary.main' : 'text.secondary',
  transition: colorTransition,
});

export const getItemLabelStyle = (isActive: boolean): SxProps<Theme> => ({
  fontSize: '0.625rem',
  // Room for descenders, taken back by the margin so the label occupies one line of its size.
  lineHeight: 1.2,
  my: '-1px',
  fontWeight: isActive ? 700 : 500,
  color: isActive ? 'primary.main' : 'text.secondary',
  maxWidth: '100%',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  transition: colorTransition,
});

export const getCreateButtonStyle = (): SxProps<Theme> => ({
  width: sizes.fab,
  height: sizes.fab,
  transform: `translateY(-${FAB_RAISE}px)`,
  boxShadow: theme => `0 6px 16px ${alpha(theme.palette.primary.main, 0.45)}`,
  transition: `transform ${duration.base}ms ${easing.standard}, box-shadow ${duration.base}ms ${easing.standard}`,
  '&:active': { transform: `translateY(-${FAB_RAISE}px) scale(0.92)` },
  [media.reducedMotion]: { transition: 'none' },
});

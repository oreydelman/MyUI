import type { SxProps, Theme } from '@mui/material/styles';

import { duration, easing, media, radius } from '../../theme/tokens';
import { DIVIDER_HEIGHT, ROW_METRICS, type SidebarVariant } from './highlight';

const slide = `${duration.slow}ms ${easing.emphasized}`;

export const getHighlightStyle = (top: number | null, variant: SidebarVariant): SxProps<Theme> => ({
  position: 'absolute',
  left: '8px',
  right: '8px',
  height: ROW_METRICS[variant].height,
  borderRadius: radius.row,
  backgroundColor: 'action.selected',
  transform: `translateY(${top ?? 0}px)`,
  transition: `transform ${slide}, opacity ${duration.base}ms ${easing.standard}`,
  opacity: top === null ? 0 : 1,
  zIndex: 0,
  pointerEvents: 'none',
  [media.reducedMotion]: { transition: 'none' },
});

export const getRowStyle = (variant: SidebarVariant): SxProps<Theme> => ({
  height: ROW_METRICS[variant].height + ROW_METRICS[variant].gap * 2,
  px: 1,
  py: `${ROW_METRICS[variant].gap}px`,
});

export const getRowButtonStyle = (isActive: boolean, expanded: boolean): SxProps<Theme> => ({
  borderRadius: radius.row,
  height: '100%',
  justifyContent: expanded ? 'space-between' : 'center',
  px: expanded ? undefined : 0,
  transition: `color ${duration.base}ms ${easing.standard}`,
  '&:hover': { backgroundColor: isActive ? 'transparent' : 'action.hover' },
});

export const getHeaderStyle = (): SxProps<Theme> => ({
  display: 'block',
  height: ROW_METRICS.desktop.headerHeight,
  lineHeight: '20px',
  pt: '6px',
  paddingInline: '24px',
});

// The height includes the 1px border, with equal space above and below it.
export const getDividerStyle = (): SxProps<Theme> => ({
  mx: 2,
  mt: '4px',
  mb: `${DIVIDER_HEIGHT - 5}px`,
});

export const getSectionToggleStyle = (): SxProps<Theme> => ({
  height: ROW_METRICS.drawer.headerHeight,
  mx: 1,
  px: 2,
  borderRadius: radius.row,
  justifyContent: 'space-between',
});

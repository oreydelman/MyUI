import type { SvgIconComponent } from '@mui/icons-material';
import Chip, { type ChipProps } from '@mui/material/Chip';
import { alpha, useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import { forwardRef, type MouseEvent, type ReactNode } from 'react';

import { metricChipTint } from '../../core/theme/tokens';
import { resolveThemeColor, type ThemeColor } from '../utils/color';
import { stopReactPropagation } from '../utils/events';
import { mergeSx } from '../utils/sx';

export type MetricChipProps = Omit<ChipProps, 'color' | 'icon' | 'label'> & {
  label: ReactNode;
  color?: ThemeColor;
  icon?: SvgIconComponent;
  tooltip?: string;
  /** Keep numbers and signs left-to-right inside RTL text. */
  isLtr?: boolean;
};

/**
 * A small tinted badge for a status or a figure. Clickable when given `onClick`.
 *
 * @example
 * <MetricChip label="+12%" color="success" icon={TrendingUpIcon} tooltip="vs last week" isLtr />
 */
export const MetricChip = forwardRef<HTMLDivElement, MetricChipProps>(
  (
    { label, color = 'primary', icon: Icon, tooltip, isLtr = false, onClick, sx, ...props },
    ref
  ) => {
    const theme = useTheme();
    const resolved = resolveThemeColor(theme, color);
    const chip = (
      <Chip
        ref={ref}
        size="small"
        {...props}
        icon={Icon ? <Icon /> : undefined}
        label={isLtr ? <span dir="ltr">{label}</span> : label}
        // A chip that explains itself keeps its clicks, as on native, so it never opens the card
        // it sits in. It stops in capture with the browser-level stop: an onClick would make the
        // chip look clickable, and a React-only stop in capture does not reach the bubbling phase.
        onClickCapture={tooltip && !onClick ? event => event.stopPropagation() : undefined}
        onClick={
          onClick &&
          ((event: MouseEvent<HTMLDivElement>) => {
            stopReactPropagation(event);
            onClick(event);
          })
        }
        sx={mergeSx(
          {
            height: 22,
            maxWidth: '100%',
            fontSize: '0.7rem',
            fontWeight: 700,
            color: resolved,
            backgroundColor: alpha(resolved, metricChipTint),
            '&.MuiChip-clickable:hover': { backgroundColor: alpha(resolved, 0.2) },
            '& .MuiChip-icon': { color: resolved, fontSize: '0.85rem', marginInlineStart: '4px' },
          },
          sx
        )}
      />
    );

    return tooltip ? (
      <Tooltip title={tooltip} placement="top">
        {chip}
      </Tooltip>
    ) : (
      chip
    );
  }
);

MetricChip.displayName = 'MetricChip';

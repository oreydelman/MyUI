import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Tooltip from '@mui/material/Tooltip';
import { type ReactNode, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile } from '../hooks/breakpoints';
import { duration, infoTooltipColors, radius, sizes } from '../theme/tokens';
import { stopReactPropagation } from '../utils/events';

const ICON_SIZES = { small: 20, medium: 24 } as const;

export interface InfoTooltipProps {
  content: ReactNode;
  size?: keyof typeof ICON_SIZES;
  maxWidth?: number;
  /** Accessible name of the help button. */
  label?: string;
}

/**
 * A "?" that explains something: on hover from `sm` up, on tap on phones.
 *
 * @example
 * <InfoTooltip content="Counted from the first day of the month." />
 */
export const InfoTooltip = ({
  content,
  size = 'small',
  maxWidth = 240,
  label,
}: InfoTooltipProps) => {
  const isMobile = useIsMobile();
  const labels = useLabels();
  const [isOpen, setIsOpen] = useState(false);
  const dimension = ICON_SIZES[size];
  const hitSlop = (dimension - sizes.touchTarget) / 2;

  const tooltip = (
    <Tooltip
      title={content}
      placement="top"
      arrow
      describeChild
      slotProps={{
        tooltip: {
          sx: {
            maxWidth,
            px: 1.5,
            py: 1,
            bgcolor: infoTooltipColors.background,
            borderRadius: radius.row,
            border: `1px solid ${infoTooltipColors.border}`,
          },
        },
        arrow: { sx: { color: infoTooltipColors.background } },
      }}
      {...(isMobile && {
        open: isOpen,
        disableFocusListener: true,
        disableHoverListener: true,
        disableTouchListener: true,
      })}
    >
      <ButtonBase
        aria-label={label ?? labels.help}
        onClick={event => {
          stopReactPropagation(event);
          setIsOpen(previous => !previous);
        }}
        sx={{
          position: 'relative',
          width: dimension,
          height: dimension,
          flexShrink: 0,
          borderRadius: '50%',
          cursor: isMobile ? 'pointer' : 'help',
          color: 'text.secondary',
          transition: `color ${duration.fast}ms`,
          '&:hover, &:active, &.Mui-focusVisible': { color: 'primary.main' },
          // Enlarges the touch target without taking up room in the line.
          '&::after': { content: '""', position: 'absolute', inset: hitSlop },
        }}
      >
        <HelpOutlineIcon sx={{ fontSize: dimension }} />
      </ButtonBase>
    </Tooltip>
  );

  return isMobile ? (
    <ClickAwayListener onClickAway={() => setIsOpen(false)}>
      <Box component="span" sx={{ display: 'inline-flex' }}>
        {tooltip}
      </Box>
    </ClickAwayListener>
  ) : (
    tooltip
  );
};

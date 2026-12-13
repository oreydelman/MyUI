import MoreVertIcon from '@mui/icons-material/MoreVert';
import IconButton, { type IconButtonProps } from '@mui/material/IconButton';
import { forwardRef } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { media, radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export type MenuTriggerButtonProps = IconButtonProps;

/**
 * The "⋮" button of a card or row. It doesn't trigger the clickable surface around it.
 *
 * @example
 * <MenuTriggerButton onClick={event => setAnchor(event.currentTarget)} />
 */
export const MenuTriggerButton = forwardRef<HTMLButtonElement, MenuTriggerButtonProps>(
  ({ onClick, children, sx, ...props }, ref) => {
    const labels = useLabels();

    return (
      <IconButton
        ref={ref}
        size="small"
        aria-label={labels.more}
        aria-haspopup="menu"
        {...props}
        onClick={event => {
          event.stopPropagation();
          onClick?.(event);
        }}
        sx={mergeSx(
          {
            width: sizes.touchTarget,
            height: sizes.touchTarget,
            flexShrink: 0,
            border: '2px solid',
            borderColor: 'divider',
            borderRadius: radius.row,
            [media.coarsePointer]: {
              width: sizes.touchTargetComfortable,
              height: sizes.touchTargetComfortable,
            },
          },
          sx
        )}
      >
        {children ?? <MoreVertIcon />}
      </IconButton>
    );
  }
);

MenuTriggerButton.displayName = 'MenuTriggerButton';

import MoreVertIcon from '@mui/icons-material/MoreVert';
import IconButton, { type IconButtonProps } from '@mui/material/IconButton';
import { forwardRef } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { radius, sizes } from '../theme/tokens';
import { stopReactPropagation } from '../utils/events';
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
          stopReactPropagation(event);
          onClick?.(event);
        }}
        sx={mergeSx(
          {
            width: sizes.menuTrigger,
            height: sizes.menuTrigger,
            minWidth: 0,
            minHeight: 0,
            flexShrink: 0,
            // Presses land on a 40px target without the button taking that room in a dense card.
            '&::after': {
              content: '""',
              position: 'absolute',
              inset: (sizes.menuTrigger - sizes.touchTarget) / 2,
            },
            border: '2px solid',
            borderColor: 'divider',
            borderRadius: radius.row,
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

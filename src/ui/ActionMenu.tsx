import type { SvgIconComponent } from '@mui/icons-material';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu, { type MenuProps } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import type { MouseEvent } from 'react';

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  icon?: SvgIconComponent;
  /** `error` marks a destructive action. */
  color?: 'default' | 'error';
  disabled?: boolean;
  /** Explains why a disabled item can't be used. */
  tooltip?: string;
}

export interface ActionMenuProps extends Omit<MenuProps, 'open' | 'onClose'> {
  open: boolean;
  onClose: (event: MouseEvent<HTMLElement>) => void;
  items: ActionMenuItem[];
}

/**
 * The overflow menu of a card or row. Open it from a `MenuTriggerButton`.
 *
 * @example
 * <ActionMenu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}
 *   items={[{ label: 'Delete', color: 'error', onClick: confirmDelete }]} />
 */
export const ActionMenu = ({ open, onClose, items, ...menuProps }: ActionMenuProps) => {
  const theme = useTheme();

  return (
    <Menu
      open={open}
      onClose={onClose}
      // Clicks must not reach a clickable card that contains the menu.
      onClick={event => event.stopPropagation()}
      {...menuProps}
    >
      {items.map(({ label, onClick, icon: Icon, color, disabled, tooltip }) => {
        const menuItem = (
          <MenuItem
            key={label}
            disabled={disabled}
            onClick={event => {
              onClose(event);
              onClick();
            }}
            sx={color === 'error' ? { color: 'error.main' } : undefined}
          >
            {Icon && (
              <ListItemIcon sx={{ color: 'inherit' }}>
                <Icon fontSize="small" />
              </ListItemIcon>
            )}
            {label}
          </MenuItem>
        );

        // A disabled action explains itself instead of silently doing nothing.
        if (disabled && tooltip) {
          return (
            <Tooltip
              key={label}
              title={tooltip}
              placement={theme.direction === 'rtl' ? 'right' : 'left'}
              arrow
            >
              <span>{menuItem}</span>
            </Tooltip>
          );
        }

        return menuItem;
      })}
    </Menu>
  );
};

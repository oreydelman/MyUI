import type { SvgIconComponent } from '@mui/icons-material';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListSubheader from '@mui/material/ListSubheader';
import Menu, { type MenuProps } from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import { type MouseEvent, type ReactNode } from 'react';

import { useBackLayer } from '../hooks/useBackLayer';
import { stopReactPropagation } from '../utils/events';

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
  icon?: SvgIconComponent;
  /** `error` marks a destructive action. */
  color?: 'default' | 'error';
  disabled?: boolean;
  /** Explains why a disabled item can't be used. */
  tooltip?: string;
  /** Separates this item from the ones above it. */
  hasDivider?: boolean;
}

export interface ActionMenuProps extends Omit<MenuProps, 'open' | 'onClose'> {
  open: boolean;
  onClose: (event: MouseEvent<HTMLElement>) => void;
  items: ActionMenuItem[];
  /** Non-interactive content above the items, e.g. who is signed in. */
  header?: ReactNode;
}

/**
 * The overflow menu of a card or row. Open it from a `MenuTriggerButton`.
 *
 * @example
 * <ActionMenu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}
 *   items={[{ label: 'Delete', color: 'error', onClick: confirmDelete }]} />
 */
export const ActionMenu = ({ open, onClose, items, header, ...menuProps }: ActionMenuProps) => {
  const theme = useTheme();

  // Handlers may stop the event, and Back has none of its own.
  useBackLayer(open, () => onClose(new Event('close') as unknown as MouseEvent<HTMLElement>));

  return (
    <Menu
      open={open}
      onClose={onClose}
      // Clicks must not reach a clickable card that contains the menu.
      onClick={stopReactPropagation}
      {...menuProps}
    >
      {header && (
        <ListSubheader sx={{ position: 'static', bgcolor: 'transparent', lineHeight: 1.5, py: 1 }}>
          {header}
        </ListSubheader>
      )}
      {header && <Divider />}
      {/* Menu rejects fragments, so a divider and its item are siblings in an array. */}
      {items.flatMap(({ label, onClick, icon: Icon, color, disabled, tooltip, hasDivider }) => {
        let entry = (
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
          entry = (
            <Tooltip
              key={label}
              title={tooltip}
              placement={theme.direction === 'rtl' ? 'right' : 'left'}
              arrow
            >
              <span>{entry}</span>
            </Tooltip>
          );
        }

        return hasDivider ? [<Divider key={`${label}-divider`} />, entry] : [entry];
      })}
    </Menu>
  );
};

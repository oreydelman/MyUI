import Badge from '@mui/material/Badge';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { forwardRef } from 'react';
import { Link } from 'react-router-dom';

import { Column } from '../../layout/Column';
import type { NavItem } from '../navigation';
import {
  getItemButtonStyle,
  getItemContentStyle,
  getItemIconStyle,
  getItemLabelStyle,
} from './styles';

interface BottomNavItemProps {
  item: NavItem;
  isActive: boolean;
}

export const BottomNavItem = forwardRef<HTMLAnchorElement, BottomNavItemProps>(
  ({ item, isActive }, ref) => {
    const Icon = item.icon;

    return (
      <ButtonBase
        ref={ref}
        component={Link}
        to={item.route}
        sx={getItemButtonStyle()}
        aria-current={isActive ? 'page' : undefined}
      >
        <Column sx={getItemContentStyle()}>
          <Badge badgeContent={item.badge} color="primary" max={99} overlap="circular">
            <Icon sx={getItemIconStyle(isActive)} />
          </Badge>
          <Typography component="span" sx={getItemLabelStyle(isActive)}>
            {item.title}
          </Typography>
        </Column>
      </ButtonBase>
    );
  }
);

BottomNavItem.displayName = 'BottomNavItem';

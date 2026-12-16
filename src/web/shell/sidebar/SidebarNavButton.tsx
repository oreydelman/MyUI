import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import { Link } from 'react-router-dom';

import { mergeSx } from '../../utils/sx';
import type { NavItem } from '../navigation';
import { useSidebar } from './SidebarContext';
import { getRowButtonStyle, getRowStyle } from './styles';

interface SidebarNavButtonProps {
  item: NavItem;
  isActive: boolean;
  isNested?: boolean;
}

export const SidebarNavButton = ({ item, isActive, isNested = false }: SidebarNavButtonProps) => {
  const theme = useTheme();
  const { expanded, isDrawer, closeDrawer } = useSidebar();
  const Icon = item.icon;

  return (
    // Tooltip placement is computed in script, so the RTL style plugin cannot mirror it.
    <Tooltip
      title={expanded ? '' : item.title}
      placement={theme.direction === 'rtl' ? 'left' : 'right'}
    >
      <ListItem sx={getRowStyle(isDrawer ? 'drawer' : 'desktop')}>
        <ListItemButton
          component={Link}
          to={item.route}
          onClick={closeDrawer}
          aria-current={isActive ? 'page' : undefined}
          aria-label={expanded ? undefined : item.title}
          sx={mergeSx(getRowButtonStyle(isActive, expanded), expanded && isNested && { pl: 4 })}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              minWidth: 0,
              flex: expanded ? 1 : 'unset',
            }}
          >
            <ListItemIcon sx={{ minWidth: 24, mr: expanded ? 1 : 0 }}>
              <Icon color={isActive ? 'primary' : 'inherit'} />
            </ListItemIcon>
            {expanded && (
              <ListItemText
                primary={item.title}
                slotProps={{ primary: { noWrap: true } }}
                sx={{ color: isActive ? 'primary.main' : 'text.primary' }}
              />
            )}
          </Box>
          {expanded && Boolean(item.badge) && (
            <Chip
              label={item.badge}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.65rem',
                fontWeight: 500,
                ml: 1,
                flexShrink: 0,
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
              }}
            />
          )}
        </ListItemButton>
      </ListItem>
    </Tooltip>
  );
};

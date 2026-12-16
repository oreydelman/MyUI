import type { SvgIconComponent } from '@mui/icons-material';
import ListItemButton, { type ListItemButtonProps } from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';

import { radius, sizes } from '../../theme/tokens';
import { mergeSx } from '../../utils/sx';
import { useSidebar } from './SidebarContext';

export interface SidebarFooterButtonProps extends Omit<ListItemButtonProps, 'children'> {
  icon: SvgIconComponent;
  label: string;
}

/**
 * A quiet action row for the sidebar footer. Shows only its icon when the sidebar is collapsed.
 *
 * @example
 * <SidebarFooterButton icon={FeedbackIcon} label={t('feedback')} onClick={openFeedback} />
 */
export const SidebarFooterButton = ({
  icon: Icon,
  label,
  sx,
  ...props
}: SidebarFooterButtonProps) => {
  const theme = useTheme();
  const { expanded } = useSidebar();

  return (
    <Tooltip title={expanded ? '' : label} placement={theme.direction === 'rtl' ? 'left' : 'right'}>
      <ListItemButton
        aria-label={expanded ? undefined : label}
        {...props}
        sx={mergeSx(
          {
            flexGrow: 0,
            mx: expanded ? 2 : 1,
            minHeight: sizes.touchTarget,
            borderRadius: radius.row,
            color: 'text.secondary',
            justifyContent: expanded ? 'flex-start' : 'center',
          },
          sx
        )}
      >
        <ListItemIcon sx={{ minWidth: expanded ? 36 : 0, color: 'inherit' }}>
          <Icon fontSize="small" />
        </ListItemIcon>
        {expanded && <ListItemText primary={label} />}
      </ListItemButton>
    </Tooltip>
  );
};

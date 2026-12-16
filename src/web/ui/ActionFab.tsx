import AddIcon from '@mui/icons-material/Add';
import type { Breakpoint } from '@mui/material';
import Fab, { type FabProps } from '@mui/material/Fab';
import SpeedDial from '@mui/material/SpeedDial';
import SpeedDialAction from '@mui/material/SpeedDialAction';
import SpeedDialIcon from '@mui/material/SpeedDialIcon';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';

export interface FabAction {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}

export interface ActionFabProps {
  /** The single action. */
  onClick?: () => void;
  /** Two or more actions turn the button into a speed dial. */
  actions?: FabAction[];
  /** Accessible name of the button. */
  label?: string;
  icon?: ReactNode;
  /** Hidden below this breakpoint, where the bottom navigation holds the create action. */
  hideBelow?: Breakpoint;
  /** Extra attributes of the single-action button, e.g. a `data-*` hook for a guided tour. */
  buttonProps?: Omit<FabProps, 'onClick' | 'children' | 'sx'> & Record<`data-${string}`, string>;
}

const POSITION = { position: 'fixed', bottom: 24, right: 24, zIndex: 'drawer' } as const;

/**
 * Floating create button for dashboard-like desktop pages.
 *
 * @example
 * <ActionFab onClick={openCreate} />
 */
export const ActionFab = ({
  onClick,
  actions,
  label,
  icon,
  hideBelow = 'md',
  buttonProps,
}: ActionFabProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const isHidden = useMediaQuery(theme.breakpoints.down(hideBelow));

  if (isHidden) {
    return null;
  }

  if (actions && actions.length > 1) {
    return (
      <SpeedDial
        ariaLabel={label ?? labels.quickActions}
        icon={<SpeedDialIcon />}
        direction="up"
        sx={POSITION}
      >
        {actions.map(action => (
          <SpeedDialAction
            key={action.label}
            icon={action.icon}
            onClick={action.onClick}
            slotProps={{
              tooltip: {
                open: true,
                title: action.label,
                placement: theme.direction === 'rtl' ? 'right' : 'left',
              },
              staticTooltipLabel: { sx: { whiteSpace: 'nowrap' } },
            }}
          />
        ))}
      </SpeedDial>
    );
  }

  return (
    <Fab
      {...buttonProps}
      color="primary"
      aria-label={label ?? actions?.[0]?.label ?? labels.create}
      onClick={onClick ?? actions?.[0]?.onClick}
      sx={POSITION}
    >
      {icon ?? <AddIcon />}
    </Fab>
  );
};

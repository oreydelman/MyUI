import Chip, { type ChipProps } from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListSubheader from '@mui/material/ListSubheader';
import Popover from '@mui/material/Popover';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { type MouseEvent, useState } from 'react';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { useBackLayer } from '../../hooks/useBackLayer';
import { getScrollbarStyle } from '../../layout/scrollbarStyle';
import { radius, sizes } from '../../theme/tokens';
import { mergeSx } from '../../utils/sx';
import type { MultiSelectItem } from './buildGroupedItems';

export interface MultiSelectChipProps extends Omit<ChipProps, 'onChange' | 'onClick' | 'label'> {
  label: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** Options, optionally with headers and dividers. See `buildGroupedItems`. */
  items: MultiSelectItem[];
}

/**
 * A filter chip that opens a list for picking several values. Not a form field.
 *
 * @example
 * <MultiSelectChip label="Rooms" items={[{ id: 'k', label: 'Kitchen' }]}
 *   selectedIds={rooms} onChange={setRooms} />
 */
export const MultiSelectChip = ({
  label,
  selectedIds,
  onChange,
  items,
  sx,
  ...props
}: MultiSelectChipProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const isActive = selectedIds.length > 0;
  // Popover positions are computed in script, so the RTL style plugin can't mirror them.
  const startSide = theme.direction === 'rtl' ? 'right' : 'left';

  const closeList = () => setAnchorEl(null);

  useBackLayer(Boolean(anchorEl), closeList);

  const toggleItem = (id: string) =>
    onChange(
      selectedIds.includes(id) ? selectedIds.filter(other => other !== id) : [...selectedIds, id]
    );

  return (
    <>
      <Chip
        variant="outlined"
        {...props}
        label={label}
        aria-haspopup="true"
        aria-expanded={Boolean(anchorEl)}
        onClick={(event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget)}
        sx={mergeSx(
          {
            height: sizes.touchTarget,
            px: { xs: 0, sm: 1 },
            borderRadius: radius.control,
            borderColor: isActive ? 'primary.main' : 'divider',
            color: isActive ? 'primary.main' : 'text.primary',
            bgcolor: isActive ? alpha(theme.palette.primary.main, 0.12) : 'transparent',
            '&.MuiChip-clickable:hover': {
              bgcolor: isActive ? alpha(theme.palette.primary.main, 0.18) : 'action.hover',
              borderColor: 'primary.main',
            },
          },
          sx
        )}
      />
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={closeList}
        anchorOrigin={{ vertical: 'bottom', horizontal: startSide }}
        transformOrigin={{ vertical: 'top', horizontal: startSide }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 200,
              maxHeight: 360,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: radius.row,
              bgcolor: 'background.paper',
            },
          },
        }}
      >
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1.5 }}>
            {labels.noOptions}
          </Typography>
        ) : (
          <List
            dense
            disablePadding
            sx={mergeSx({ overflowY: 'auto', flex: 1 }, getScrollbarStyle)}
          >
            {items.map(item => {
              if (item.isDivider) {
                return <Divider key={item.id} component="li" />;
              }

              if (item.subheaderLabel) {
                return (
                  <ListSubheader
                    key={item.id}
                    disableSticky
                    sx={{
                      fontSize: '0.7rem',
                      color: 'text.secondary',
                      lineHeight: '1.8rem',
                      bgcolor: 'transparent',
                    }}
                  >
                    {item.subheaderLabel}
                  </ListSubheader>
                );
              }

              const isSelected = selectedIds.includes(item.id);

              return (
                <li key={item.id}>
                  <ListItemButton
                    selected={isSelected}
                    aria-pressed={isSelected}
                    onClick={() => toggleItem(item.id)}
                    sx={{
                      minHeight: sizes.touchTarget,
                      mx: 0.5,
                      my: 0.25,
                      px: 1.5,
                      borderRadius: radius.control,
                      '&.Mui-selected': {
                        bgcolor: alpha(theme.palette.primary.main, 0.16),
                        color: 'primary.main',
                      },
                      '&.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': {
                        bgcolor: alpha(theme.palette.primary.main, 0.24),
                      },
                    }}
                  >
                    {item.content ?? item.label}
                  </ListItemButton>
                </li>
              );
            })}
          </List>
        )}
      </Popover>
    </>
  );
};

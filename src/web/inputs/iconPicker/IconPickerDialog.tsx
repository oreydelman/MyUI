import type { SvgIconComponent } from '@mui/icons-material';
import Box from '@mui/material/Box';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Pagination from '@mui/material/Pagination';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import { useState } from 'react';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { AppDialog, type BaseDialogProps } from '../../dialogs/AppDialog';
import { Column } from '../../layout/Column';

const ICONS_PER_PAGE = 30;

interface IconPickerDialogProps extends BaseDialogProps {
  title: string;
  icons: Record<string, SvgIconComponent>;
  selected: string;
  onSelect: (name: string) => void;
}

export const IconPickerDialog = ({
  isOpen,
  closeDialog,
  title,
  icons,
  selected,
  onSelect,
}: IconPickerDialogProps) => {
  const labels = useLabels();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const names = Object.keys(icons).filter(name =>
    name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const pageCount = Math.ceil(names.length / ICONS_PER_PAGE);

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={title}
      maxWidth="sm"
      forceDialog
      // It opens on top of a form dialog.
      sx={{ zIndex: theme => theme.zIndex.modal + 2 }}
    >
      <DialogContent sx={{ height: 480, px: 1 }}>
        <Column height="100%" justifyContent="space-between" spacing={2}>
          <Column spacing={2}>
            <TextField
              fullWidth
              size="small"
              variant="filled"
              hiddenLabel
              placeholder={labels.search}
              value={search}
              onChange={event => {
                setSearch(event.target.value);
                setPage(1);
              }}
              slotProps={{ htmlInput: { 'aria-label': labels.search } }}
            />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))',
                gap: 1,
                justifyItems: 'center',
              }}
            >
              {names.slice((page - 1) * ICONS_PER_PAGE, page * ICONS_PER_PAGE).map(name => {
                const Icon = icons[name];

                return (
                  <Tooltip key={name} title={name}>
                    <IconButton
                      aria-label={name}
                      aria-pressed={name === selected}
                      color={name === selected ? 'primary' : 'default'}
                      onClick={() => onSelect(name)}
                    >
                      <Icon fontSize="large" />
                    </IconButton>
                  </Tooltip>
                );
              })}
            </Box>
          </Column>
          {pageCount > 1 && (
            <Pagination
              count={pageCount}
              page={page}
              onChange={(_, next) => setPage(next)}
              sx={{ alignSelf: 'center' }}
            />
          )}
        </Column>
      </DialogContent>
    </AppDialog>
  );
};

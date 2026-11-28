import type { SvgIconComponent } from '@mui/icons-material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Button, { type ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePendingSubmit } from '../../core/usePendingSubmit';
import { Column } from '../layout/Column';
import { AppDialog, type BaseDialogProps } from './AppDialog';

export interface ConfirmDialogProps extends BaseDialogProps {
  /** A question naming the object: `Delete "Groceries"?` */
  title: string;
  /** The consequence, in one or two lines. */
  description?: ReactNode;
  /** Extra content, such as a preview of affected data or a replacement choice. */
  children?: ReactNode;
  /**
   * The dialog closes when it finishes. Throw, or return `false`, to keep it open.
   */
  onConfirm: () => unknown;
  /** Use the verb: "Delete", "Leave", "Remove". Defaults to "Delete" or "Confirm". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** `error` (default) marks the action as destructive. */
  confirmColor?: ButtonProps['color'];
  titleIcon?: SvgIconComponent;
  isPending?: boolean;
  isConfirmDisabled?: boolean;
  onError?: (error: unknown) => void;
}

/**
 * The one confirmation dialog: centered on every breakpoint, never a bottom sheet.
 *
 * @example
 * <ConfirmDialog isOpen={isOpen} closeDialog={close} title="Delete this list?"
 *   description="Its items are removed for everyone." onConfirm={() => deleteList(id)} />
 */
export const ConfirmDialog = ({
  isOpen,
  closeDialog,
  title,
  description,
  children,
  onConfirm,
  confirmLabel,
  cancelLabel,
  confirmColor = 'error',
  titleIcon,
  isPending = false,
  isConfirmDisabled = false,
  onError,
}: ConfirmDialogProps) => {
  const labels = useLabels();
  const { isRunning, run } = usePendingSubmit(closeDialog, onError);
  const isBusy = isPending || isRunning;
  const isDestructive = confirmColor === 'error';

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={isBusy ? () => {} : closeDialog}
      title={title}
      titleIcon={titleIcon ?? (isDestructive ? WarningAmberIcon : undefined)}
      titleIconColor={isDestructive ? 'error.main' : 'primary.main'}
      forceDialog
    >
      {(description || children) && (
        <DialogContent sx={{ pt: 1, px: 1 }}>
          <Column spacing={2}>
            {description && (
              <Typography variant="body2" color="text.secondary" component="div">
                {description}
              </Typography>
            )}
            {children}
          </Column>
        </DialogContent>
      )}
      <DialogActions>
        <Button onClick={closeDialog} variant="outlined" disabled={isBusy}>
          {cancelLabel ?? labels.cancel}
        </Button>
        <Button
          variant="contained"
          color={confirmColor}
          onClick={() => void run(onConfirm)}
          disabled={isBusy || isConfirmDisabled}
          startIcon={isBusy ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {confirmLabel ?? (isDestructive ? labels.delete : labels.confirm)}
        </Button>
      </DialogActions>
    </AppDialog>
  );
};

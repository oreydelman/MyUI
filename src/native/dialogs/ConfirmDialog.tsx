import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePendingSubmit } from '../../core/usePendingSubmit';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import type { IconSource } from '../primitives/Icon';
import type { PaletteColorName } from '../theme/createNativeTheme';
import { AppDialog, type BaseDialogProps, DialogActions, DialogContent } from './AppDialog';

export interface ConfirmDialogProps extends BaseDialogProps {
  /** A question naming the object: `Delete "Groceries"?` */
  title: string;
  /** The consequence, in one or two lines. */
  description?: string;
  children?: ReactNode;
  /** The dialog closes when it finishes. Throw, or return `false`, to keep it open. */
  onConfirm: () => unknown;
  /** Use the verb: "Delete", "Leave", "Remove". Defaults to "Delete" or "Confirm". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** `error` (default) marks the action as destructive. */
  confirmColor?: PaletteColorName;
  titleIcon?: IconSource;
  isPending?: boolean;
  isConfirmDisabled?: boolean;
  onError?: (error: unknown) => void;
}

/**
 * The one confirmation dialog: centered on every screen size, never a bottom sheet.
 *
 * @example
 * <ConfirmDialog isOpen={isOpen} closeDialog={close} title="Delete this list?"
 *   onConfirm={() => deleteList(id)} />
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
      titleIcon={titleIcon ?? (isDestructive ? 'warning-outline' : undefined)}
      titleIconColor={isDestructive ? 'error' : 'primary'}
      forceDialog
    >
      {(description || children) && (
        <DialogContent>
          {description && (
            <AppText variant="body2" color="text.secondary">
              {description}
            </AppText>
          )}
          {children}
        </DialogContent>
      )}
      <DialogActions>
        <Button
          variant="outlined"
          label={cancelLabel ?? labels.cancel}
          onPress={closeDialog}
          disabled={isBusy}
        />
        <Button
          color={confirmColor}
          label={confirmLabel ?? (isDestructive ? labels.delete : labels.confirm)}
          onPress={() => void run(onConfirm)}
          loading={isBusy}
          disabled={isConfirmDisabled}
        />
      </DialogActions>
    </AppDialog>
  );
};

import type { Breakpoint } from '@mui/material';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import type { CSSProperties, ReactNode } from 'react';
import { type FieldValues, useFormContext } from 'react-hook-form';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePendingSubmit } from '../../core/usePendingSubmit';
import { Column } from '../layout/Column';
import { stopReactPropagation } from '../utils/events';
import { AppDialog, type BaseDialogProps } from './AppDialog';

export interface FormDialogProps<T extends FieldValues> extends BaseDialogProps {
  title: string;
  /**
   * Receives the valid values. The dialog closes and resets when it finishes. Throw, or return
   * `false`, to keep it open (for example to show a "name taken" field error).
   */
  onSubmit: (data: T) => unknown;
  /** The fields, stacked with the standard spacing. */
  children: ReactNode;
  /** Switches the default submit label from "Create" to "Update". */
  isUpdateForm?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  isSubmitDisabled?: boolean;
  onSubmitError?: (error: unknown) => void;
  maxWidth?: Breakpoint;
}

// The form fills the dialog, so its content scrolls under fixed actions and a child that should
// scroll alone (a `ScrollableColumn` with `flex: 1, minHeight: 0`) gets the remaining height.
const FORM_STYLE: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  minHeight: 0,
};

/**
 * A create or edit form in an `AppDialog`. Must be inside a react-hook-form `FormProvider`.
 *
 * @example
 * <FormProvider {...methods}>
 *   <FormDialog isOpen={isOpen} closeDialog={close} title="New item" onSubmit={createItem}>
 *     <TextInput name="name" label="Name" required />
 *   </FormDialog>
 * </FormProvider>
 */
export const FormDialog = <T extends FieldValues>({
  isOpen,
  closeDialog,
  title,
  onSubmit,
  children,
  isUpdateForm = false,
  submitLabel,
  cancelLabel,
  isPending = false,
  isSubmitDisabled = false,
  onSubmitError,
  maxWidth = 'xs',
}: FormDialogProps<T>) => {
  const labels = useLabels();
  const { reset, handleSubmit } = useFormContext<T>();

  const closeForm = () => {
    reset();
    closeDialog();
  };

  const { isRunning, run } = usePendingSubmit(closeForm, onSubmitError);
  const isBusy = isPending || isRunning;

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={isBusy ? () => {} : closeForm}
      title={title}
      maxWidth={maxWidth}
    >
      <form
        noValidate
        style={FORM_STYLE}
        onSubmit={event => {
          // A form dialog opened from inside another form must not submit that one too.
          stopReactPropagation(event);
          void handleSubmit(data => run(() => onSubmit(data)))(event);
        }}
      >
        <DialogContent sx={{ pt: 1, display: 'flex', flexDirection: 'column' }}>
          <Column spacing={2} sx={{ flex: '1 1 auto', minHeight: 0 }}>
            {children}
          </Column>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeForm} variant="outlined" disabled={isBusy}>
            {cancelLabel ?? labels.cancel}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isBusy || isSubmitDisabled}
            startIcon={isBusy ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {submitLabel ?? (isUpdateForm ? labels.update : labels.create)}
          </Button>
        </DialogActions>
      </form>
    </AppDialog>
  );
};

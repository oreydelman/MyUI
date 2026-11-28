import type { ReactNode } from 'react';
import { type FieldValues, useFormContext } from 'react-hook-form';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePendingSubmit } from '../../core/usePendingSubmit';
import {
  AppDialog,
  type AppDialogProps,
  type BaseDialogProps,
  DialogActions,
  DialogContent,
  useDialogActionStyle,
} from '../dialogs/AppDialog';
import { Button } from '../primitives/Button';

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
  maxWidth?: AppDialogProps['maxWidth'];
}

interface FormActionsProps {
  cancelLabel: string;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: () => void;
  isBusy: boolean;
  isSubmitDisabled: boolean;
}

// Separate so the button layout can read the shape the surrounding dialog took.
const FormActions = ({
  cancelLabel,
  submitLabel,
  onCancel,
  onSubmit,
  isBusy,
  isSubmitDisabled,
}: FormActionsProps) => {
  const cancelStyle = useDialogActionStyle(false);
  const submitStyle = useDialogActionStyle(true);

  return (
    <DialogActions>
      <Button
        variant="outlined"
        label={cancelLabel}
        onPress={onCancel}
        disabled={isBusy}
        style={cancelStyle}
      />
      <Button
        label={submitLabel}
        onPress={onSubmit}
        loading={isBusy}
        disabled={isSubmitDisabled}
        style={submitStyle}
      />
    </DialogActions>
  );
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
      <DialogContent>{children}</DialogContent>
      <FormActions
        cancelLabel={cancelLabel ?? labels.cancel}
        submitLabel={submitLabel ?? (isUpdateForm ? labels.update : labels.create)}
        onCancel={closeForm}
        onSubmit={() => void handleSubmit(data => run(() => onSubmit(data)))()}
        isBusy={isBusy}
        isSubmitDisabled={isSubmitDisabled}
      />
    </AppDialog>
  );
};

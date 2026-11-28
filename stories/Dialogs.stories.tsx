import { Button, DialogActions, DialogContent, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormProvider, useForm } from 'react-hook-form';

import { AppDialog, ConfirmDialog, FormDialog } from '../src/web/dialogs';
import { useOpen } from '../src/web/hooks';
import { TextInput } from '../src/web/inputs';

const meta: Meta = { title: 'Dialogs/Components' };

export default meta;

const wait = () => new Promise(resolve => setTimeout(resolve, 1000));

const AppDialogDemo = () => {
  const [isOpen, open, close] = useOpen(true);

  return (
    <>
      <Button variant="contained" onClick={open}>
        Open
      </Button>
      <AppDialog isOpen={isOpen} closeDialog={close} title="Share list">
        <DialogContent>
          <Typography>Centered from 900px up, a bottom sheet below.</Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={close}>
            Cancel
          </Button>
          <Button variant="contained" onClick={close}>
            Share
          </Button>
        </DialogActions>
      </AppDialog>
    </>
  );
};

const FormDialogDemo = () => {
  const [isOpen, open, close] = useOpen(true);
  const methods = useForm({ defaultValues: { name: '' }, mode: 'all' });

  return (
    <FormProvider {...methods}>
      <Button variant="contained" onClick={open}>
        Open
      </Button>
      <FormDialog isOpen={isOpen} closeDialog={close} title="New item" onSubmit={wait}>
        <TextInput name="name" label="Name" required />
      </FormDialog>
    </FormProvider>
  );
};

const ConfirmDialogDemo = () => {
  const [isOpen, open, close] = useOpen(true);

  return (
    <>
      <Button variant="contained" color="error" onClick={open}>
        Delete
      </Button>
      <ConfirmDialog
        isOpen={isOpen}
        closeDialog={close}
        title='Delete "Groceries"?'
        description="Its items are removed for everyone. This cannot be undone."
        onConfirm={wait}
      />
    </>
  );
};

export const AppDialogStory: StoryObj = { name: 'AppDialog', render: () => <AppDialogDemo /> };
export const FormDialogStory: StoryObj = { name: 'FormDialog', render: () => <FormDialogDemo /> };
export const ConfirmDialogStory: StoryObj = {
  name: 'ConfirmDialog',
  render: () => <ConfirmDialogDemo />,
};

import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import TuneIcon from '@mui/icons-material/Tune';
import {
  Button,
  Card,
  CardActionArea,
  DialogActions,
  DialogContent,
  Typography,
} from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { RHFDatePicker } from '../src/web/date';
import { AppDialog, ConfirmDialog, FormDialog, SettingsDialog } from '../src/web/dialogs';
import { useOpen } from '../src/web/hooks';
import { LanguageSelect, TextInput } from '../src/web/inputs';
import { SettingsGroup, SettingsRow } from '../src/web/ui';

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

const DialogInCardDemo = () => {
  const [isOpen, open, close] = useOpen(false);
  const [cardClicks, setCardClicks] = useState(0);
  const methods = useForm({ defaultValues: { due: '' } });

  return (
    <FormProvider {...methods}>
      <Card sx={{ maxWidth: 320 }}>
        <CardActionArea
          sx={{ p: 2 }}
          onClick={() => {
            setCardClicks(count => count + 1);
            open();
          }}
        >
          <Typography>Card clicks: {cardClicks}</Typography>
        </CardActionArea>
        <AppDialog isOpen={isOpen} closeDialog={close} title="Pick a date">
          <DialogContent>
            <Typography sx={{ mb: 2 }}>
              Open the calendar, then tap elsewhere in the dialog: it closes, and the card count
              stays the same.
            </Typography>
            <RHFDatePicker name="due" label="Due date" />
          </DialogContent>
        </AppDialog>
      </Card>
    </FormProvider>
  );
};

const SettingsDialogDemo = () => {
  const [isOpen, open, close] = useOpen(true);
  const [language, setLanguage] = useState('en');

  return (
    <>
      <Button onClick={open}>Settings</Button>
      {isOpen && (
        <SettingsDialog
          isOpen
          closeDialog={close}
          title="Settings"
          sections={[
            {
              id: 'general',
              label: 'General',
              icon: TuneIcon,
              content: (
                <SettingsGroup title="General">
                  <SettingsRow label="Language">
                    <LanguageSelect
                      label="Language"
                      value={language}
                      onChange={setLanguage}
                      languages={[
                        { code: 'en', label: 'English', flag: 'GB' },
                        { code: 'he', label: 'עברית', flag: 'IL' },
                      ]}
                    />
                  </SettingsRow>
                </SettingsGroup>
              ),
            },
            {
              id: 'apps',
              label: 'Connected apps',
              icon: HubOutlinedIcon,
              content: <Typography>Nothing is connected yet.</Typography>,
            },
          ]}
        />
      )}
    </>
  );
};

export const SettingsDialogStory: StoryObj = {
  name: 'SettingsDialog',
  render: () => <SettingsDialogDemo />,
};
export const AppDialogStory: StoryObj = { name: 'AppDialog', render: () => <AppDialogDemo /> };
export const DialogInCardStory: StoryObj = {
  name: 'AppDialog inside a card',
  render: () => <DialogInCardDemo />,
};
export const FormDialogStory: StoryObj = { name: 'FormDialog', render: () => <FormDialogDemo /> };
export const ConfirmDialogStory: StoryObj = {
  name: 'ConfirmDialog',
  render: () => <ConfirmDialogDemo />,
};

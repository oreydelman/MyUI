import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { type DefaultValues, type FieldValues, FormProvider, useForm } from 'react-hook-form';

import { MyUIProvider } from '../../src/core/labels';
import {
  FormDialog,
  type FormDialogProps,
  RHFDatePicker,
  RHFGroupedSelect,
  RHFIconPicker,
  RHFSelect,
  RHFSwitch,
  RHFToggleGroup,
  TextInput,
} from '../../src/native/forms';
import { renderNative, setViewport } from './utils';

beforeEach(() => setViewport(390));

const button = (name: string) => screen.getByRole('button', { name });

interface HarnessProps extends Partial<FormDialogProps<FieldValues>> {
  defaultValues: DefaultValues<FieldValues>;
  children: ReactNode;
}

const Harness = ({ defaultValues, children, ...dialog }: HarnessProps) => {
  const methods = useForm({ defaultValues });

  return (
    <FormProvider {...methods}>
      <FormDialog isOpen closeDialog={() => {}} title="New item" onSubmit={() => {}} {...dialog}>
        {children}
      </FormDialog>
    </FormProvider>
  );
};

describe('FormDialog', () => {
  const name = <TextInput name="name" label="Name" required />;

  it('stays open on invalid values, then submits, resets and closes', async () => {
    const onSubmit = jest.fn();
    const close = jest.fn();
    await renderNative(
      <Harness defaultValues={{ name: '' }} onSubmit={onSubmit} closeDialog={close}>
        {name}
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Name is required')).toBeOnTheScreen());
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Name'), 'Milk');
    await fireEvent.press(button('Create'));
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Milk' });
    expect(screen.getByLabelText('Name').props.value).toBe('');
  });

  it('stays open when submitting returns false', async () => {
    const onSubmit = jest.fn(async () => false);
    const close = jest.fn();
    await renderNative(
      <Harness
        defaultValues={{ name: 'Milk' }}
        onSubmit={onSubmit}
        closeDialog={close}
        isUpdateForm
      >
        {name}
      </Harness>
    );

    await fireEvent.press(button('Update'));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    await waitFor(() => expect(button('Update')).toBeEnabled());
    expect(close).not.toHaveBeenCalled();
  });

  it('reports a thrown error and stays open', async () => {
    const failure = new Error('taken');
    const onSubmitError = jest.fn();
    const close = jest.fn();
    await renderNative(
      <Harness
        defaultValues={{ name: 'Milk' }}
        onSubmit={() => Promise.reject(failure)}
        onSubmitError={onSubmitError}
        closeDialog={close}
      >
        {name}
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(onSubmitError).toHaveBeenCalledWith(failure));
    expect(close).not.toHaveBeenCalled();
  });

  it('resets on cancel', async () => {
    const close = jest.fn();
    await renderNative(
      <Harness defaultValues={{ name: 'Milk' }} closeDialog={close}>
        {name}
      </Harness>
    );

    await fireEvent.changeText(screen.getByLabelText('Name'), 'Bread');
    await fireEvent.press(button('Cancel'));

    expect(close).toHaveBeenCalled();
    expect(screen.getByLabelText('Name').props.value).toBe('Milk');
  });
});

describe('TextInput', () => {
  it('stores numbers and validates their range', async () => {
    const onSubmit = jest.fn();
    await renderNative(
      <Harness defaultValues={{ amount: null }} onSubmit={onSubmit}>
        <TextInput
          name="amount"
          label="Amount"
          type="number"
          required
          max={5000}
          thousandSeparators
        />
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Amount is required')).toBeOnTheScreen());

    await fireEvent.changeText(screen.getByLabelText('Amount'), '9000');
    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Amount must be at most 5000')).toBeOnTheScreen());
    expect(screen.getByLabelText('Amount').props.value).toBe('9,000');

    await fireEvent.changeText(screen.getByLabelText('Amount'), '4200.5');
    await fireEvent.press(button('Create'));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ amount: 4200.5 }));
  });

  it('passes validation messages through the fieldError label', async () => {
    await renderNative(
      <MyUIProvider labels={{ fieldError: (message, field) => `${field}: ${message}` }}>
        <Harness defaultValues={{ code: 'a' }}>
          <TextInput name="code" label="Code" minLength={3} rules={{ deps: [] }} />
        </Harness>
      </MyUIProvider>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() =>
      expect(screen.getByText('Code: Code must be at least 3 characters')).toBeOnTheScreen()
    );
  });
});

describe('form pickers', () => {
  it('RHFSelect and RHFGroupedSelect require and store a choice', async () => {
    const onSubmit = jest.fn();
    await renderNative(
      <Harness defaultValues={{ room: '', who: '' }} onSubmit={onSubmit}>
        <RHFSelect name="room" label="Room" required options={[{ value: 'k', label: 'Kitchen' }]} />
        <RHFGroupedSelect
          name="who"
          label="Who"
          groups={[{ label: 'Kids', options: [{ value: 'n', label: 'Noa' }] }]}
        />
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Room is required')).toBeOnTheScreen());

    await fireEvent.press(button('Room'));
    await fireEvent.press(button('Kitchen'));
    await fireEvent.press(button('Who'));
    await fireEvent.press(button('Noa'));
    await fireEvent.press(button('Create'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ room: 'k', who: 'n' }));
  });

  it('RHFSwitch, RHFToggleGroup and RHFIconPicker store their values', async () => {
    const onSubmit = jest.fn();
    await renderNative(
      <Harness defaultValues={{ remind: false, priority: '', icon: '' }} onSubmit={onSubmit}>
        <RHFSwitch name="remind" label="Remind me" />
        <RHFToggleGroup
          name="priority"
          label="Priority"
          required
          options={[
            { value: 'low', label: 'Low' },
            { value: 'high', label: 'High' },
          ]}
        />
        <RHFIconPicker name="icon" label="Icon" icons={{ Home: 'home', Pets: 'paw' }} />
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Priority is required')).toBeOnTheScreen());

    await fireEvent(screen.getByRole('switch', { name: 'Remind me' }), 'valueChange', true);
    await fireEvent.press(screen.getByRole('radio', { name: 'High' }));
    await fireEvent.press(button('Icon'));
    await fireEvent.press(button('Pets'));
    await fireEvent.press(button('Create'));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ remind: true, priority: 'high', icon: 'Pets' })
    );
  });

  it('RHFDatePicker requires and stores a date string', async () => {
    const onSubmit = jest.fn();
    await renderNative(
      <Harness defaultValues={{ due: '' }} onSubmit={onSubmit}>
        <RHFDatePicker
          name="due"
          label="Due"
          required="Pick a date"
          minDate="2026-05-01"
          maxDate="2026-05-31"
        />
      </Harness>
    );

    await fireEvent.press(button('Create'));
    await waitFor(() => expect(screen.getByText('Pick a date')).toBeOnTheScreen());

    await fireEvent.press(button('Due'));
    await fireEvent.press(button('09/05/2026'));
    await fireEvent.press(button('Create'));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ due: '2026-05-09' }));
  });
});

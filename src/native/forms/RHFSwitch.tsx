import { type ComponentRef, forwardRef } from 'react';
import type { Switch } from 'react-native';

import { SwitchInput, type SwitchInputProps } from '../inputs/SwitchInput';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFSwitchProps = Omit<SwitchInputProps, 'value' | 'onChange'> & FormFieldProps;

/**
 * A boolean form value as a settings-style row: label and helper text, switch at the end.
 *
 * @example
 * <RHFSwitch name="remind" label="Remind me" helper="The evening before" />
 */
export const RHFSwitch = forwardRef<ComponentRef<typeof Switch>, RHFSwitchProps>(
  ({ name, required, rules, error, disabled, ...props }, ref) => {
    const {
      field,
      error: fieldError,
      ref: fieldRef,
    } = useFormField({ name, label: props.label, required, rules }, ref);

    return (
      <SwitchInput
        ref={fieldRef}
        {...props}
        value={Boolean(field.value)}
        onChange={value => {
          field.onChange(value);
          field.onBlur();
        }}
        error={fieldError || error}
        disabled={disabled || field.disabled}
      />
    );
  }
);

RHFSwitch.displayName = 'RHFSwitch';

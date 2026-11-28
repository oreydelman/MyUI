import { type ComponentRef, forwardRef } from 'react';
import type { View } from 'react-native';

import { IconPickerInput, type IconPickerInputProps } from '../inputs/IconPickerInput';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFIconPickerProps = Omit<IconPickerInputProps, 'value' | 'onChange'> & FormFieldProps;

/**
 * A form field that stores an icon name, picked from a searchable sheet.
 *
 * @example
 * <RHFIconPicker name="icon" label="Icon" icons={{ Home: 'home', Pets: 'paw' }} />
 */
export const RHFIconPicker = forwardRef<ComponentRef<typeof View>, RHFIconPickerProps>(
  ({ name, required, rules, error, disabled, onBlur, ...props }, ref) => {
    const {
      field,
      error: fieldError,
      ref: fieldRef,
    } = useFormField({ name, label: props.label ?? '', required, rules }, ref);

    return (
      <IconPickerInput
        ref={fieldRef}
        {...props}
        value={field.value as string | null | undefined}
        onChange={field.onChange}
        onBlur={() => {
          field.onBlur();
          onBlur?.();
        }}
        error={fieldError || error}
        disabled={disabled || field.disabled}
      />
    );
  }
);

RHFIconPicker.displayName = 'RHFIconPicker';

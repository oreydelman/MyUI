import { type ComponentRef, forwardRef } from 'react';
import type { View } from 'react-native';

import { DateInput, type DateInputProps } from '../inputs/DateInput';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFDatePickerProps = Omit<DateInputProps, 'value' | 'onChange'> & FormFieldProps;

/**
 * A date form field. The form value is a `YYYY-MM-DD` string, `''` when empty.
 *
 * @example
 * <RHFDatePicker name="dueDate" label="Due" required />
 */
export const RHFDatePicker = forwardRef<ComponentRef<typeof View>, RHFDatePickerProps>(
  ({ name, required, rules, error, disabled, onBlur, ...props }, ref) => {
    const {
      field,
      error: fieldError,
      ref: fieldRef,
    } = useFormField({ name, label: props.label ?? '', required, rules }, ref);

    return (
      <DateInput
        ref={fieldRef}
        {...props}
        value={(field.value as string | null | undefined) ?? ''}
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

RHFDatePicker.displayName = 'RHFDatePicker';

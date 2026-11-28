import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import type { TextInputInstance } from 'react-native';

import { Input, type InputProps } from '../inputs/Input';
import { NumberInput } from '../inputs/NumberInput';
import { type FormFieldProps, useFormField } from './useFormField';

export interface TextInputProps
  extends Omit<InputProps, 'value' | 'defaultValue' | 'onChange'>, FormFieldProps {
  /** `number` stores numbers (`null` when empty). */
  type?: 'text' | 'number';
  /** For `type="number"`. */
  min?: number;
  max?: number;
  /** For text. */
  minLength?: number;
  maxLength?: number;
  /** For `type="number"`: group thousands while typing. The form value stays a number. */
  thousandSeparators?: boolean;
}

/**
 * The text field of every form: filled, wired to react-hook-form.
 *
 * @example
 * <TextInput name="title" label="Title" required maxLength={80} />
 */
// Annotated so the published types keep React Native's public ref type.
export const TextInput: ForwardRefExoticComponent<
  TextInputProps & RefAttributes<TextInputInstance>
> = forwardRef<TextInputInstance, TextInputProps>(
  (
    {
      name,
      label = '',
      required,
      min,
      max,
      minLength,
      maxLength,
      rules,
      thousandSeparators = false,
      type = 'text',
      error,
      editable,
      onBlur,
      onChangeText,
      ...props
    },
    ref
  ) => {
    const {
      field,
      error: fieldError,
      ref: inputRef,
    } = useFormField({ name, label, type, required, min, max, minLength, maxLength, rules }, ref);
    const shared: InputProps = {
      ...props,
      label,
      error: fieldError || error,
      editable: field.disabled ? false : editable,
      onBlur: event => {
        field.onBlur();
        onBlur?.(event);
      },
    };

    if (type === 'number') {
      return (
        <NumberInput
          ref={inputRef}
          {...shared}
          value={typeof field.value === 'number' ? field.value : null}
          onChange={field.onChange}
          onChangeText={onChangeText}
          thousandSeparators={thousandSeparators}
        />
      );
    }

    return (
      <Input
        ref={inputRef}
        {...shared}
        value={String(field.value ?? '')}
        onChangeText={text => {
          field.onChange(text);
          onChangeText?.(text);
        }}
      />
    );
  }
);

TextInput.displayName = 'TextInput';

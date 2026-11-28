import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type Ref,
} from 'react';
import type { View } from 'react-native';

import { ToggleGroup, type ToggleGroupProps } from '../inputs/ToggleGroup';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFToggleGroupProps<TValue extends string = string> = Omit<
  ToggleGroupProps<TValue>,
  'value' | 'onChange'
> &
  FormFieldProps;

const RHFToggleGroupBase = <TValue extends string>(
  { name, required, rules, error, disabled, ...props }: RHFToggleGroupProps<TValue>,
  ref: ForwardedRef<ComponentRef<typeof View>>
) => {
  const {
    field,
    error: fieldError,
    ref: fieldRef,
  } = useFormField({ name, label: props.label ?? '', required, rules }, ref);

  return (
    <ToggleGroup<TValue>
      ref={fieldRef}
      {...props}
      value={field.value as TValue | null | undefined}
      onChange={value => {
        field.onChange(value);
        field.onBlur();
      }}
      error={fieldError || error}
      disabled={disabled || field.disabled}
    />
  );
};

/**
 * A form value picked from 2–4 options, with a thumb that slides to the selection.
 *
 * @example
 * <RHFToggleGroup name="priority" label="Priority"
 *   options={[{ value: 'low', label: 'Low' }, { value: 'high', label: 'High', color: 'error' }]} />
 */
export const RHFToggleGroup = forwardRef(RHFToggleGroupBase) as <TValue extends string = string>(
  props: RHFToggleGroupProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

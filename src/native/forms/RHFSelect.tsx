import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type Ref,
} from 'react';
import type { View } from 'react-native';

import { SelectInput, type SelectInputProps, type SelectOption } from '../inputs/SelectInput';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFSelectProps<TValue extends string | number = string> = Omit<
  SelectInputProps<TValue>,
  'value' | 'onChange' | 'options' | 'groups'
> &
  FormFieldProps & { options: SelectOption<TValue>[] };

const RHFSelectBase = <TValue extends string | number>(
  { name, required, rules, error, disabled, onBlur, ...props }: RHFSelectProps<TValue>,
  ref: ForwardedRef<ComponentRef<typeof View>>
) => {
  const {
    field,
    error: fieldError,
    ref: fieldRef,
  } = useFormField({ name, label: props.label ?? '', required, rules }, ref);

  return (
    <SelectInput<TValue>
      ref={fieldRef}
      {...props}
      value={field.value as TValue | null | undefined}
      onChange={field.onChange}
      onBlur={() => {
        field.onBlur();
        onBlur?.();
      }}
      error={fieldError || error}
      disabled={disabled || field.disabled}
    />
  );
};

/**
 * A form dropdown over a flat list of options.
 *
 * @example
 * <RHFSelect name="room" label="Room" required options={[{ value: 'kitchen', label: 'Kitchen' }]} />
 */
export const RHFSelect = forwardRef(RHFSelectBase) as <TValue extends string | number = string>(
  props: RHFSelectProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

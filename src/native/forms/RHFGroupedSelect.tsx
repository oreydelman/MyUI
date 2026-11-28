import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  type ReactElement,
  type Ref,
} from 'react';
import type { View } from 'react-native';

import { SelectInput, type SelectInputProps, type SelectOptionGroup } from '../inputs/SelectInput';
import { type FormFieldProps, useFormField } from './useFormField';

export type RHFGroupedSelectProps<TValue extends string | number = string> = Omit<
  SelectInputProps<TValue>,
  'value' | 'onChange' | 'options' | 'groups'
> &
  FormFieldProps & { groups: SelectOptionGroup<TValue>[] };

const RHFGroupedSelectBase = <TValue extends string | number>(
  { name, required, rules, error, disabled, onBlur, ...props }: RHFGroupedSelectProps<TValue>,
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
 * A form dropdown whose options are split into labelled groups.
 *
 * @example
 * <RHFGroupedSelect name="assignee" label="Assignee"
 *   groups={[{ label: 'Adults', options: adults }, { label: 'Kids', options: kids }]} />
 */
export const RHFGroupedSelect = forwardRef(RHFGroupedSelectBase) as <
  TValue extends string | number = string,
>(
  props: RHFGroupedSelectProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

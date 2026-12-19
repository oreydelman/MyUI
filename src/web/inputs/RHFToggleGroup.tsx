import type { FormControlProps } from '@mui/material/FormControl';
import { forwardRef } from 'react';
import { useController } from 'react-hook-form';

import { useFieldRules } from '../../core/forms/useFieldRules';
import { useLabels } from '../../core/labels/MyUIProvider';
import { ToggleGroup, type ToggleOption } from './ToggleGroup';

export type { ToggleOption };

export type RHFToggleGroupProps<TValue extends string = string> = Omit<
  FormControlProps,
  'defaultValue' | 'required' | 'onChange'
> & {
  name: string;
  label?: string;
  options: ToggleOption<TValue>[];
  /** Shown as selected while the form value is empty. */
  defaultValue?: TValue;
  required?: boolean | string;
};

const ToggleGroupBase = <TValue extends string>(
  {
    name,
    label = '',
    options,
    defaultValue,
    required,
    disabled,
    fullWidth = true,
    ...props
  }: RHFToggleGroupProps<TValue>,
  ref: React.Ref<HTMLDivElement>
) => {
  const labels = useLabels();
  const rules = useFieldRules({ label, required });
  const { field, fieldState } = useController({ name, rules });

  return (
    <ToggleGroup
      ref={ref}
      label={label}
      options={options}
      value={field.value as TValue | undefined}
      defaultValue={defaultValue}
      onChange={(next: TValue) => field.onChange(next)}
      onBlur={field.onBlur}
      firstOptionRef={field.ref}
      disabled={disabled}
      fullWidth={fullWidth}
      error={Boolean(fieldState.error)}
      helperText={
        fieldState.error?.message ? labels.fieldError(fieldState.error.message, label) : undefined
      }
      {...props}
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
export const RHFToggleGroup = forwardRef(ToggleGroupBase) as <TValue extends string>(
  props: RHFToggleGroupProps<TValue> & { ref?: React.Ref<HTMLDivElement> }
) => React.ReactElement;

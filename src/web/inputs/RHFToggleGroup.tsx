import type { SvgIconComponent } from '@mui/icons-material';
import FormControl, { type FormControlProps } from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { forwardRef, useId } from 'react';
import { useController } from 'react-hook-form';

import { useFieldRules } from '../../core/forms/useFieldRules';
import { useLabels } from '../../core/labels/MyUIProvider';
import type { ThemeColor } from '../utils/color';
import { getToggleButtonStyle, getToggleGroupStyle } from './toggleGroupStyles';

export interface ToggleOption<TValue extends string = string> {
  value: TValue;
  label: string;
  icon?: SvgIconComponent;
  /** Color of the thumb and text while selected. Defaults to `primary`. */
  color?: ThemeColor;
}

export type RHFToggleGroupProps<TValue extends string = string> = Omit<
  FormControlProps,
  'defaultValue' | 'required'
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
  const labelId = useId();
  const rules = useFieldRules({ label, required });
  const { field, fieldState } = useController({ name, rules });
  const value = (field.value as TValue | undefined) ?? defaultValue;
  const selectedIndex = options.findIndex(option => option.value === value);
  const selectedColor = options[selectedIndex]?.color ?? 'primary';

  return (
    <FormControl
      ref={ref}
      component="fieldset"
      fullWidth={fullWidth}
      disabled={disabled}
      error={Boolean(fieldState.error)}
      {...props}
    >
      {label && (
        <Typography id={labelId} variant="caption" color="text.secondary" mb={0.5} display="block">
          {label}
        </Typography>
      )}
      <ToggleButtonGroup
        value={value ?? null}
        exclusive
        disabled={disabled}
        aria-labelledby={label ? labelId : undefined}
        onChange={(_, next: TValue | null) => {
          // Clicking the selected option again must not clear the value.
          if (next !== null) {
            field.onChange(next);
          }
        }}
        onBlur={field.onBlur}
        sx={getToggleGroupStyle(selectedColor, selectedIndex, options.length)}
      >
        {options.map(({ value: optionValue, label: optionLabel, icon: Icon, color }, index) => (
          <ToggleButton
            key={optionValue}
            ref={index === 0 ? field.ref : undefined}
            value={optionValue}
            size="small"
            sx={getToggleButtonStyle(color ?? 'primary')}
          >
            {Icon && <Icon sx={{ fontSize: 18 }} />}
            {optionLabel}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {fieldState.error?.message && (
        <FormHelperText>{labels.fieldError(fieldState.error.message, label)}</FormHelperText>
      )}
    </FormControl>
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

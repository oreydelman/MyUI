import type { SvgIconComponent } from '@mui/icons-material';
import FormControl, { type FormControlProps } from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { type FocusEventHandler, forwardRef, type Ref, useId } from 'react';

import type { ThemeColor } from '../utils/color';
import { getToggleButtonStyle, getToggleGroupStyle } from './toggleGroupStyles';

export interface ToggleOption<TValue extends string = string> {
  value: TValue;
  label: string;
  icon?: SvgIconComponent;
  /** Color of the thumb and text while selected. Defaults to `primary`. */
  color?: ThemeColor;
}

export type ToggleGroupProps<TValue extends string = string> = Omit<
  FormControlProps,
  'defaultValue' | 'onChange' | 'onBlur' | 'error'
> & {
  /** Two to four choices. */
  options: ToggleOption<TValue>[];
  value: TValue | null | undefined;
  onChange: (value: TValue) => void;
  /** Shown as selected while `value` is empty. */
  defaultValue?: TValue;
  label?: string;
  helperText?: string;
  error?: boolean;
  onBlur?: FocusEventHandler<HTMLElement>;
  /** Reaches the first option, so a form can focus it. */
  firstOptionRef?: Ref<HTMLButtonElement>;
};

const ToggleGroupBase = <TValue extends string>(
  {
    options,
    value,
    onChange,
    defaultValue,
    label = '',
    helperText,
    error = false,
    disabled,
    fullWidth = true,
    onBlur,
    firstOptionRef,
    ...props
  }: ToggleGroupProps<TValue>,
  ref: Ref<HTMLDivElement>
) => {
  const labelId = useId();
  const shown = value ?? defaultValue;
  const selectedIndex = options.findIndex(option => option.value === shown);
  const selectedColor = options[selectedIndex]?.color ?? 'primary';

  return (
    <FormControl
      ref={ref}
      component="fieldset"
      fullWidth={fullWidth}
      disabled={disabled}
      error={error}
      {...props}
    >
      {label && (
        <Typography id={labelId} variant="caption" color="text.secondary" mb={0.5} display="block">
          {label}
        </Typography>
      )}
      <ToggleButtonGroup
        value={shown ?? null}
        exclusive
        disabled={disabled}
        aria-labelledby={label ? labelId : undefined}
        onChange={(_, next: TValue | null) => {
          // Clicking the selected option again must not clear the value.
          if (next !== null) {
            onChange(next);
          }
        }}
        onBlur={onBlur}
        sx={getToggleGroupStyle(selectedColor, selectedIndex, options.length)}
      >
        {options.map(({ value: optionValue, label: optionLabel, icon: Icon, color }, index) => (
          <ToggleButton
            key={optionValue}
            ref={index === 0 ? firstOptionRef : undefined}
            value={optionValue}
            size="small"
            sx={getToggleButtonStyle(color ?? 'primary')}
          >
            {Icon && <Icon sx={{ fontSize: 18 }} />}
            {optionLabel}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};

/**
 * One value picked from 2–4 options, with a thumb that slides to the selection. Not a form field:
 * use `RHFToggleGroup` inside a form.
 *
 * @example
 * <ToggleGroup label="Type" value={type} onChange={setType}
 *   options={[{ value: 'expense', label: 'Expenses', color: 'error' }, { value: 'income', label: 'Income', color: 'success' }]} />
 */
export const ToggleGroup = forwardRef(ToggleGroupBase) as <TValue extends string = string>(
  props: ToggleGroupProps<TValue> & { ref?: Ref<HTMLDivElement> }
) => React.ReactElement;

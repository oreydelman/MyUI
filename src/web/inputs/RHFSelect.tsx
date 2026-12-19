import MenuItem from '@mui/material/MenuItem';
import { forwardRef, type ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { mergeSx } from '../utils/sx';
import { TextInput, type TextInputProps } from './TextInput';

export interface SelectOption {
  value: string | number;
  label: string;
  /** Rich menu row, shown instead of `label`. */
  content?: ReactNode;
  disabled?: boolean;
}

export type RHFSelectProps = Omit<TextInputProps, 'select' | 'type' | 'thousandSeparators'> & {
  options: SelectOption[];
  /** Extra menu rows after the options go in `children`. */
  children?: ReactNode;
};

/**
 * A form dropdown over a flat list of options.
 *
 * @example
 * <RHFSelect name="room" label="Room" required options={[{ value: 'kitchen', label: 'Kitchen' }]} />
 */
export const RHFSelect = forwardRef<HTMLInputElement, RHFSelectProps>(
  ({ options, children, sx, ...props }, ref) => {
    const labels = useLabels();

    return (
      <TextInput
        ref={ref}
        {...props}
        select
        sx={mergeSx(props.fullWidth ? { flex: 1, minWidth: 0 } : undefined, sx)}
      >
        {options.map(option => (
          <MenuItem key={option.value} value={option.value} disabled={option.disabled}>
            {option.content ?? option.label}
          </MenuItem>
        ))}
        {options.length === 0 && !children && <MenuItem disabled>{labels.noOptions}</MenuItem>}
        {children}
      </TextInput>
    );
  }
);

RHFSelect.displayName = 'RHFSelect';

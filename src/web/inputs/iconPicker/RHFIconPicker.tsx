import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { forwardRef } from 'react';
import { useController } from 'react-hook-form';

import { useOpen } from '../../../core/hooks/useOpen';
import { useLabels } from '../../../core/labels/MyUIProvider';
import { IconPickerDialog } from './IconPickerDialog';

export type RHFIconPickerProps = Omit<TextFieldProps, 'name' | 'value' | 'onChange'> & {
  name: string;
  label?: string;
  /** The choices, keyed by the name stored in the form. */
  icons: Record<string, SvgIconComponent>;
  defaultIcon?: string;
  dialogTitle?: string;
};

/**
 * A form field that stores an icon name, picked from a searchable dialog.
 *
 * @example
 * <RHFIconPicker name="icon" label="Icon" icons={{ Home: HomeIcon, Pets: PetsIcon }} />
 */
export const RHFIconPicker = forwardRef<HTMLInputElement, RHFIconPickerProps>(
  ({ name, label, icons, defaultIcon, dialogTitle, slotProps, ...props }, ref) => {
    const labels = useLabels();
    const { field } = useController({ name });
    const [isOpen, open, close] = useOpen();
    const value: string = field.value || defaultIcon || Object.keys(icons)[0] || '';
    const Icon = icons[value] ?? CategoryIcon;

    return (
      <>
        <TextField
          variant="filled"
          fullWidth
          {...props}
          label={label}
          value={value}
          inputRef={ref}
          onClick={open}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              open();
            }
          }}
          slotProps={{
            ...slotProps,
            input: {
              readOnly: true,
              startAdornment: (
                <InputAdornment position="start">
                  <Icon fontSize="small" />
                </InputAdornment>
              ),
            },
            htmlInput: { 'aria-haspopup': 'dialog', style: { cursor: 'pointer' } },
          }}
        />
        {isOpen && (
          <IconPickerDialog
            isOpen
            closeDialog={close}
            title={dialogTitle ?? labels.chooseIcon}
            icons={icons}
            selected={value}
            onSelect={next => {
              field.onChange(next);
              close();
            }}
          />
        )}
      </>
    );
  }
);

RHFIconPicker.displayName = 'RHFIconPicker';

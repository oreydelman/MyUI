import FormControlLabel, { type FormControlLabelProps } from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { forwardRef } from 'react';
import { useController } from 'react-hook-form';

import { Column } from '../layout/Column';
import { mergeSx } from '../utils/sx';

export type RHFSwitchProps = Omit<
  FormControlLabelProps,
  'control' | 'name' | 'label' | 'checked' | 'onChange'
> & {
  name: string;
  label: string;
  helper?: string;
};

/**
 * A boolean form value as a settings-style row: label and helper text, switch at the end.
 *
 * @example
 * <RHFSwitch name="remind" label="Remind me" helper="The evening before" />
 */
export const RHFSwitch = forwardRef<HTMLInputElement, RHFSwitchProps>(
  ({ name, label, helper, sx, ...props }, ref) => {
    const { field } = useController({ name });

    return (
      <FormControlLabel
        {...props}
        labelPlacement="start"
        sx={mergeSx({ m: 0, py: 0.5, gap: 2, justifyContent: 'space-between' }, sx)}
        label={
          <Column spacing={0.5} minWidth={0}>
            <Typography variant="body2" fontWeight={600}>
              {label}
            </Typography>
            {helper && (
              <Typography variant="caption" color="text.secondary">
                {helper}
              </Typography>
            )}
          </Column>
        }
        control={
          <Switch
            checked={Boolean(field.value)}
            onChange={(_, checked) => field.onChange(checked)}
            onBlur={field.onBlur}
            slotProps={{
              input: {
                name: field.name,
                ref: (element: HTMLInputElement | null) => {
                  field.ref(element);

                  if (typeof ref === 'function') {
                    ref(element);
                  } else if (ref) {
                    ref.current = element;
                  }
                },
              },
            }}
          />
        }
      />
    );
  }
);

RHFSwitch.displayName = 'RHFSwitch';

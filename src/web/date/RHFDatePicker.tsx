import InputLabel from '@mui/material/InputLabel';
import type { TextFieldProps } from '@mui/material/TextField';
import type { DateView } from '@mui/x-date-pickers';
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { MobileDatePicker } from '@mui/x-date-pickers/MobileDatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { forwardRef, useId, useState } from 'react';
import { useController } from 'react-hook-form';

import { useFieldRules } from '../../core/forms/useFieldRules';
import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile } from '../hooks/breakpoints';
import { useBackLayer } from '../hooks/useBackLayer';
import { Column } from '../layout/Column';

export interface RHFDatePickerProps {
  /** The form value is a `YYYY-MM-DD` string, `''` when empty. */
  name: string;
  label?: string;
  required?: boolean | string;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  /** Pick a month; the value is its first day. */
  monthYearOnly?: boolean;
  /** Display format. */
  format?: string;
  disabled?: boolean;
  textFieldProps?: TextFieldProps;
  /** Control the calendar from outside; leave out to let the field open it. */
  open?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

const DAY_CELLS = {
  '& .MuiDayCalendar-weekDayLabel': { width: 40, height: 40 },
  '& .MuiPickersDay-root': { width: 40, height: 40, fontSize: '1rem' },
};

/**
 * A date form field: popover calendar from `sm` up, dialog picker on phones. Needs a
 * `LocalizationProvider` with the dayjs adapter.
 *
 * @example
 * <RHFDatePicker name="dueDate" label="Due" required />
 */
export const RHFDatePicker = forwardRef<HTMLInputElement, RHFDatePickerProps>(
  (
    {
      name,
      label = '',
      required,
      minDate,
      maxDate,
      monthYearOnly = false,
      format,
      disabled,
      textFieldProps,
      open,
      onOpen,
      onClose,
    },
    ref
  ) => {
    const isMobile = useIsMobile();
    const labels = useLabels();
    const labelId = useId();
    const [isSelfOpen, setIsSelfOpen] = useState(false);
    const isOpen = open ?? isSelfOpen;
    const rules = useFieldRules({ label, required });
    const { field, fieldState } = useController({ name, rules });
    const Picker = isMobile ? MobileDatePicker : DesktopDatePicker;
    const views: DateView[] = monthYearOnly ? ['year', 'month'] : ['year', 'month', 'day'];

    const openCalendar = () => {
      setIsSelfOpen(true);
      onOpen?.();
    };

    const closeCalendar = () => {
      setIsSelfOpen(false);
      onClose?.();
    };

    useBackLayer(isOpen, closeCalendar);

    return (
      <Column spacing={0.5} sx={{ minWidth: 0.5 }}>
        {label && (
          <InputLabel id={labelId} error={Boolean(fieldState.error)}>
            {label}
          </InputLabel>
        )}
        <Picker
          value={field.value ? dayjs(field.value as string) : null}
          onChange={date => {
            const next = date && monthYearOnly ? date.startOf('month') : date;

            field.onChange(next?.isValid() ? next.format('YYYY-MM-DD') : '');
          }}
          views={views}
          openTo={monthYearOnly ? 'month' : 'day'}
          format={format ?? (monthYearOnly ? 'MM/YYYY' : 'DD/MM/YYYY')}
          minDate={minDate}
          maxDate={maxDate}
          disabled={disabled}
          open={isOpen}
          onOpen={openCalendar}
          onClose={closeCalendar}
          inputRef={element => {
            field.ref(element);

            if (typeof ref === 'function') {
              ref(element);
            } else if (ref) {
              ref.current = element;
            }
          }}
          slotProps={{
            textField: {
              ...textFieldProps,
              fullWidth: true,
              size: 'small',
              onBlur: field.onBlur,
              error: Boolean(fieldState.error),
              helperText: fieldState.error?.message
                ? labels.fieldError(fieldState.error.message, label)
                : textFieldProps?.helperText,
              'aria-labelledby': label ? labelId : undefined,
            },
            desktopPaper: { sx: DAY_CELLS },
            dialog: { sx: DAY_CELLS },
          }}
        />
      </Column>
    );
  }
);

RHFDatePicker.displayName = 'RHFDatePicker';

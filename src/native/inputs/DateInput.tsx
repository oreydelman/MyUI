import { type ComponentRef, forwardRef, useState } from 'react';
import type { View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { CalendarDialog, type CalendarProps } from './CalendarDialog';
import { formatDayValue, formatMonthValue, parseDateValue } from './dateValue';
import { type FieldProps, PickerField } from './field';

export interface DateInputProps extends FieldProps, CalendarProps {
  /** `YYYY-MM-DD`, or `''` when empty. */
  value: string;
  onChange: (value: string) => void;
  /** `YYYY-MM-DD`. */
  minDate?: string;
  /** `YYYY-MM-DD`. */
  maxDate?: string;
  /** Pick a month; the value is its first day. */
  monthYearOnly?: boolean;
  /** The text in the field. Defaults to `DD/MM/YYYY`, or `MM/YYYY` for months. */
  formatValue?: (value: string) => string;
  placeholder?: string;
  disabled?: boolean;
  /** Offer a button in the calendar that empties the value. */
  isClearable?: boolean;
  clearLabel?: string;
  /** Title of the calendar dialog. Defaults to `label`. */
  dialogTitle?: string;
  /** Runs when the calendar closes. */
  onBlur?: () => void;
}

/**
 * A date field that opens a calendar. The value is a plain `YYYY-MM-DD` string.
 *
 * @example
 * <DateInput label="Due" value={dueDate} onChange={setDueDate} minDate="2026-01-01" />
 */
export const DateInput = forwardRef<ComponentRef<typeof View>, DateInputProps>(
  (
    {
      value,
      onChange,
      minDate,
      maxDate,
      monthYearOnly = false,
      weekStartsOn,
      formatMonthName,
      formatWeekdayName,
      formatValue = monthYearOnly ? formatMonthValue : formatDayValue,
      placeholder,
      disabled,
      isClearable = true,
      clearLabel,
      dialogTitle,
      onBlur,
      ...field
    },
    ref
  ) => {
    const labels = useLabels();
    const [isOpen, setIsOpen] = useState(false);
    const title = dialogTitle ?? (field.label || labels.openCalendar);

    const close = () => {
      setIsOpen(false);
      onBlur?.();
    };

    const choose = (next: string) => {
      onChange(next);
      close();
    };

    return (
      <>
        <PickerField
          ref={ref}
          {...field}
          valueText={parseDateValue(value) ? formatValue(value) : ''}
          placeholder={placeholder ?? (field.label ? undefined : labels.openCalendar)}
          disabled={disabled}
          isOpen={isOpen}
          onPress={() => setIsOpen(true)}
          icon="calendar-outline"
        />
        {isOpen && (
          <CalendarDialog
            title={title}
            closeDialog={close}
            value={value}
            minDate={minDate}
            maxDate={maxDate}
            monthYearOnly={monthYearOnly}
            weekStartsOn={weekStartsOn}
            formatMonthName={formatMonthName}
            formatWeekdayName={formatWeekdayName}
            onSelect={choose}
            onClear={isClearable && value ? () => choose('') : undefined}
            clearLabel={clearLabel ?? labels.clear}
          />
        )}
      </>
    );
  }
);

DateInput.displayName = 'DateInput';

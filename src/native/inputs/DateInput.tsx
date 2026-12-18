import { type ComponentRef, forwardRef, useRef, useState } from 'react';
import { ScrollView, type View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Button } from '../primitives/Button';
import { useTheme } from '../theme/AppThemeProvider';
import { CalendarDialog, CalendarPanel, type CalendarProps } from './CalendarDialog';
import { formatDayValue, formatMonthValue, parseDateValue } from './dateValue';
import { type Anchor, Dropdown } from './Dropdown';
import { type FieldProps, PickerField, type TextAppearance } from './field';

const MENU_WIDTH = 320;
const MENU_HEIGHT = 380;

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
  /** `dropdown` opens the calendar as a menu under the field instead of a dialog. */
  presentation?: 'dialog' | 'dropdown';
  /** `text` shows the date as plain text until pressed, for editing in place. */
  variant?: 'field' | 'text';
  /** With `variant="text"`, how the date looks. */
  textAppearance?: TextAppearance;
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
      presentation = 'dialog',
      variant = 'field',
      textAppearance,
      ...field
    },
    ref
  ) => {
    const labels = useLabels();
    const theme = useTheme();
    const [isOpen, setIsOpen] = useState(false);
    const [anchor, setAnchor] = useState<Anchor | null>(null);
    const fieldRef = useRef<ComponentRef<typeof View> | null>(null);

    const setFieldRef = (node: ComponentRef<typeof View> | null) => {
      fieldRef.current = node;

      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };

    // The dropdown is placed from the field's position, so it is measured before it opens.
    const open = () => {
      if (presentation !== 'dropdown' || !fieldRef.current) {
        setIsOpen(true);

        return;
      }

      fieldRef.current.measureInWindow((x, y, width, height) => {
        setAnchor({ x, y, width, height });
        setIsOpen(true);
      });
    };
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
          ref={setFieldRef}
          {...field}
          valueText={parseDateValue(value) ? formatValue(value) : ''}
          placeholder={placeholder ?? (field.label ? undefined : labels.openCalendar)}
          disabled={disabled}
          isOpen={isOpen}
          onPress={open}
          icon="calendar-outline"
          isText={variant === 'text'}
          textAppearance={textAppearance}
        />
        {isOpen && presentation === 'dropdown' && anchor && (
          <Dropdown anchor={anchor} close={close} width={MENU_WIDTH} maxHeight={MENU_HEIGHT}>
            <ScrollView contentContainerStyle={{ padding: theme.spacing(1) }}>
              <CalendarPanel
                isMenu
                value={value}
                minDate={minDate}
                maxDate={maxDate}
                monthYearOnly={monthYearOnly}
                weekStartsOn={weekStartsOn}
                formatMonthName={formatMonthName}
                formatWeekdayName={formatWeekdayName}
                onSelect={choose}
              />
              {isClearable && value && (
                <Button
                  variant="text"
                  label={clearLabel ?? labels.clear}
                  onPress={() => choose('')}
                />
              )}
            </ScrollView>
          </Dropdown>
        )}
        {isOpen && presentation === 'dialog' && (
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

import { type ComponentRef, forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { CalendarDialog, type CalendarProps } from './CalendarDialog';
import { addMonths, formatMonthAndYear, isMonthOutOfRange, todayValue } from './dateValue';

export interface MonthSelectorProps
  extends Omit<ViewProps, 'children'>, Pick<CalendarProps, 'formatMonthName'> {
  /** Any `YYYY-MM-DD` day of the shown month. */
  value: string;
  /** Receives the first day of the chosen month. */
  onChange: (value: string) => void;
  /** `YYYY-MM-DD`. Defaults to five years back. */
  minDate?: string;
  /** `YYYY-MM-DD`. Defaults to the end of the current year. */
  maxDate?: string;
  /** The text between the arrows. Defaults to the short month and year in the device locale. */
  formatLabel?: (value: string) => string;
}

/**
 * Steps through months with arrows, or jumps to one from a grid.
 *
 * @example
 * <MonthSelector value={month} onChange={setMonth} />
 */
export const MonthSelector = forwardRef<ComponentRef<typeof View>, MonthSelectorProps>(
  (
    {
      value,
      onChange,
      minDate = `${Number(todayValue().slice(0, 4)) - 5}-01-01`,
      maxDate = `${todayValue().slice(0, 4)}-12-31`,
      formatLabel = formatMonthAndYear,
      formatMonthName,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const labels = useLabels();
    const [isOpen, setIsOpen] = useState(false);
    const previous = addMonths(value, -1);
    const next = addMonths(value, 1);
    const text = formatLabel(value);

    return (
      <View ref={ref} {...props} style={[styles.row, style]}>
        <IconButton
          icon="chevron-back"
          mirrorInRtl
          color="primary"
          label={labels.previousMonth}
          onPress={() => onChange(previous)}
          disabled={isMonthOutOfRange(previous, minDate)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${labels.openCalendar}: ${text}`}
          onPress={() => setIsOpen(true)}
          // Keeps the label compact; only the pressable area grows to about 40.
          hitSlop={{ top: theme.spacing(0.75), bottom: theme.spacing(0.75) }}
          style={[
            styles.label,
            { paddingHorizontal: theme.spacing(0.5), paddingVertical: theme.spacing(0.25) },
          ]}
        >
          <AppText weight="semibold" numberOfLines={1}>
            {text}
          </AppText>
        </Pressable>
        <IconButton
          icon="chevron-forward"
          mirrorInRtl
          color="primary"
          label={labels.nextMonth}
          onPress={() => onChange(next)}
          disabled={isMonthOutOfRange(next, undefined, maxDate)}
        />
        {isOpen && (
          <CalendarDialog
            title={labels.openCalendar}
            closeDialog={() => setIsOpen(false)}
            value={value}
            minDate={minDate}
            maxDate={maxDate}
            monthYearOnly
            formatMonthName={formatMonthName}
            onSelect={month => {
              onChange(month);
              setIsOpen(false);
            }}
          />
        )}
      </View>
    );
  }
);

MonthSelector.displayName = 'MonthSelector';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 160,
  },
  label: { alignItems: 'center', justifyContent: 'center', flexShrink: 1 },
});

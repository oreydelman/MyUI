import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import {
  defaultMonthName,
  defaultWeekdayName,
  formatDayValue,
  isDayOutOfRange,
  isMonthOutOfRange,
  localDate,
  parseDateValue,
  toDateValue,
  todayValue,
} from './dateValue';

/** How the calendar names months and weekdays, and where its weeks begin. */
export interface CalendarProps {
  /** 0 is Sunday (the default), 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Defaults to the short month name from `Intl.DateTimeFormat` in the device locale. */
  formatMonthName?: (month: Date) => string;
  /** Defaults to the narrow weekday name from `Intl.DateTimeFormat` in the device locale. */
  formatWeekdayName?: (day: Date) => string;
}

export interface CalendarPanelProps extends CalendarProps {
  value: string;
  minDate?: string;
  maxDate?: string;
  monthYearOnly?: boolean;
  /** Receives the chosen day, or the first day of the chosen month with `monthYearOnly`. */
  onSelect: (value: string) => void;
  /** The dropdown's look: title first with both arrows after it, and round days. */
  isMenu?: boolean;
}

interface CalendarDialogProps extends CalendarPanelProps {
  title: string;
  closeDialog: () => void;
  /** Shows a button that empties the value. */
  onClear?: () => void;
  clearLabel?: string;
}

type CalendarView = 'day' | 'month' | 'year';

const YEARS_PER_PAGE = 12;
const DAY_SIZE = 36;

interface HeaderProps {
  title: string;
  onTitlePress?: () => void;
  previousLabel: string;
  nextLabel: string;
  onPrevious: () => void;
  onNext: () => void;
  isPreviousDisabled: boolean;
  isNextDisabled: boolean;
  isMenu: boolean;
}

const Header = ({
  title,
  onTitlePress,
  previousLabel,
  nextLabel,
  onPrevious,
  onNext,
  isPreviousDisabled,
  isNextDisabled,
  isMenu,
}: HeaderProps) => {
  const theme = useTheme();
  const previous = (
    <IconButton
      icon="chevron-back"
      mirrorInRtl
      color={isMenu ? undefined : 'primary'}
      label={previousLabel}
      onPress={onPrevious}
      disabled={isPreviousDisabled}
    />
  );

  return (
    <View style={styles.header}>
      {!isMenu && previous}
      <Pressable
        accessibilityRole={onTitlePress ? 'button' : 'header'}
        accessibilityLabel={title}
        onPress={onTitlePress}
        disabled={!onTitlePress}
        style={[
          styles.center,
          styles.fill,
          { minHeight: theme.sizes.touchTarget },
          isMenu && [styles.menuTitle, { gap: theme.spacing(0.5), paddingStart: theme.spacing(1) }],
        ]}
      >
        <AppText weight="bold">{title}</AppText>
        {isMenu && onTitlePress && <Icon icon="caret-down" size={14} color="text.secondary" />}
      </Pressable>
      {isMenu && previous}
      <IconButton
        icon="chevron-forward"
        mirrorInRtl
        color={isMenu ? undefined : 'primary'}
        label={nextLabel}
        onPress={onNext}
        disabled={isNextDisabled}
      />
    </View>
  );
};

interface CellProps {
  label: string;
  accessibilityLabel?: string;
  isSelected: boolean;
  isCurrent?: boolean;
  disabled: boolean;
  onPress: () => void;
  /** A circle, for a day of the dropdown. */
  isRound?: boolean;
}

const Cell = ({
  label,
  accessibilityLabel = label,
  isSelected,
  isCurrent = false,
  disabled,
  onPress,
  isRound = false,
}: CellProps) => {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isSelected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.center,
        {
          minHeight: theme.sizes.touchTarget,
          borderRadius: theme.radius.button,
          borderWidth: 1,
          ...(isRound && {
            alignSelf: 'center' as const,
            width: DAY_SIZE,
            minHeight: DAY_SIZE,
            borderRadius: DAY_SIZE / 2,
          }),
          borderColor: isCurrent ? theme.colors.primary.main : 'transparent',
          backgroundColor: isSelected ? theme.colors.primary.main : 'transparent',
        },
      ]}
    >
      <AppText
        variant="body2"
        color={
          disabled
            ? 'text.disabled'
            : isSelected
              ? theme.colors.primary.contrastText
              : 'text.primary'
        }
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

export const CalendarPanel = ({
  value,
  minDate,
  maxDate,
  monthYearOnly = false,
  weekStartsOn = 0,
  formatMonthName = defaultMonthName,
  formatWeekdayName = defaultWeekdayName,
  onSelect,
  isMenu = false,
}: CalendarPanelProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const today = todayValue();
  const [view, setView] = useState<CalendarView>(monthYearOnly ? 'month' : 'day');
  // The month being looked at. An empty value opens on today, pulled inside the bounds.
  const [shown, setShown] = useState(() => {
    const clamped =
      minDate && today < minDate ? minDate : maxDate && today > maxDate ? maxDate : today;
    const date = parseDateValue(value) ?? parseDateValue(clamped) ?? new Date();

    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const { year, month } = shown;
  const minYear = minDate ? Number(minDate.slice(0, 4)) : -Infinity;
  const maxYear = maxDate ? Number(maxDate.slice(0, 4)) : Infinity;

  const showMonth = (nextYear: number, nextMonth: number) => {
    const date = localDate(nextYear, nextMonth, 1);

    setShown({ year: date.getFullYear(), month: date.getMonth() });
  };

  if (view === 'year') {
    const first = year - (year % YEARS_PER_PAGE);
    const last = first + YEARS_PER_PAGE - 1;

    return (
      <View style={{ gap: theme.spacing(1) }}>
        <Header
          isMenu={isMenu}
          title={`${first}–${last}`}
          previousLabel={labels.previousYear}
          nextLabel={labels.nextYear}
          onPrevious={() => showMonth(year - YEARS_PER_PAGE, month)}
          onNext={() => showMonth(year + YEARS_PER_PAGE, month)}
          isPreviousDisabled={first <= minYear}
          isNextDisabled={last >= maxYear}
        />
        <View style={[styles.grid, { rowGap: theme.spacing(1) }]}>
          {Array.from({ length: YEARS_PER_PAGE }, (_, index) => first + index).map(option => (
            <View key={option} style={[styles.third, { paddingHorizontal: theme.spacing(0.5) }]}>
              <Cell
                label={String(option)}
                isSelected={option === year}
                disabled={option < minYear || option > maxYear}
                onPress={() => {
                  showMonth(option, month);
                  setView('month');
                }}
              />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (view === 'month') {
    return (
      <View style={{ gap: theme.spacing(1) }}>
        <Header
          isMenu={isMenu}
          title={String(year)}
          onTitlePress={() => setView('year')}
          previousLabel={labels.previousYear}
          nextLabel={labels.nextYear}
          onPrevious={() => showMonth(year - 1, month)}
          onNext={() => showMonth(year + 1, month)}
          isPreviousDisabled={year <= minYear}
          isNextDisabled={year >= maxYear}
        />
        <View style={[styles.grid, { rowGap: theme.spacing(1) }]}>
          {Array.from({ length: 12 }, (_, index) => {
            const date = localDate(year, index, 1);
            const option = toDateValue(date);

            return (
              <View key={option} style={[styles.third, { paddingHorizontal: theme.spacing(0.5) }]}>
                <Cell
                  label={formatMonthName(date)}
                  isSelected={value.slice(0, 7) === option.slice(0, 7)}
                  isCurrent={today.slice(0, 7) === option.slice(0, 7)}
                  disabled={isMonthOutOfRange(option, minDate, maxDate)}
                  onPress={() => {
                    if (monthYearOnly) {
                      onSelect(option);

                      return;
                    }

                    showMonth(year, index);
                    setView('day');
                  }}
                />
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  const firstOfMonth = localDate(year, month, 1);
  const leading = (firstOfMonth.getDay() - weekStartsOn + 7) % 7;
  const dayCount = localDate(year, month + 1, 0).getDate();
  const weekCount = Math.ceil((leading + dayCount) / 7);

  return (
    <View style={{ gap: theme.spacing(0.5) }}>
      <Header
        isMenu={isMenu}
        title={`${formatMonthName(firstOfMonth)} ${year}`}
        onTitlePress={() => setView('month')}
        previousLabel={labels.previousMonth}
        nextLabel={labels.nextMonth}
        onPrevious={() => showMonth(year, month - 1)}
        onNext={() => showMonth(year, month + 1)}
        isPreviousDisabled={isMonthOutOfRange(toDateValue(localDate(year, month - 1, 1)), minDate)}
        isNextDisabled={isMonthOutOfRange(
          toDateValue(localDate(year, month + 1, 1)),
          undefined,
          maxDate
        )}
      />
      <View style={styles.week}>
        {Array.from({ length: 7 }, (_, index) => {
          // 1 January 2023 was a Sunday.
          const weekday = localDate(2023, 0, 1 + ((weekStartsOn + index) % 7));

          return (
            <View key={index} style={[styles.fill, styles.center]}>
              <AppText testID="weekday" variant="caption" color="text.secondary">
                {formatWeekdayName(weekday)}
              </AppText>
            </View>
          );
        })}
      </View>
      {Array.from({ length: weekCount }, (_, week) => (
        <View key={week} style={styles.week}>
          {Array.from({ length: 7 }, (_, weekday) => {
            const day = week * 7 + weekday - leading + 1;

            if (day < 1 || day > dayCount) {
              return <View key={weekday} style={styles.fill} />;
            }

            const option = toDateValue(localDate(year, month, day));

            return (
              <View key={weekday} style={styles.fill}>
                <Cell
                  label={String(day)}
                  accessibilityLabel={formatDayValue(option)}
                  isRound={isMenu}
                  isSelected={option === value}
                  isCurrent={option === today}
                  disabled={isDayOutOfRange(option, minDate, maxDate)}
                  onPress={() => onSelect(option)}
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
};

/** The calendar in an `AppDialog`. Render it only while open. */
export const CalendarDialog = ({
  title,
  closeDialog,
  onClear,
  clearLabel,
  ...panel
}: CalendarDialogProps) => (
  <AppDialog isOpen closeDialog={closeDialog} title={title}>
    <DialogContent>
      <CalendarPanel {...panel} />
      {onClear && clearLabel && <Button variant="text" label={clearLabel} onPress={onClear} />}
    </DialogContent>
  </AppDialog>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  menuTitle: { flexDirection: 'row', justifyContent: 'flex-start' },
  center: { alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1 },
  week: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  third: { width: '33.33%' },
});

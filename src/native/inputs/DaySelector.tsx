import { type ComponentRef, forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { CalendarDialog, type CalendarProps } from './CalendarDialog';
import { addDays, formatDayValue, isDayOutOfRange } from './dateValue';

export interface DaySelectorProps extends Omit<ViewProps, 'children'>, CalendarProps {
  /** `YYYY-MM-DD`. */
  value: string;
  onChange: (value: string) => void;
  /** `YYYY-MM-DD`. */
  minDate?: string;
  /** `YYYY-MM-DD`. */
  maxDate?: string;
  /** The text between the arrows. Defaults to `DD/MM/YYYY`. */
  formatLabel?: (value: string) => string;
}

/**
 * Steps through days with arrows, or jumps to one from a calendar.
 *
 * @example
 * <DaySelector value={day} onChange={setDay} />
 */
export const DaySelector = forwardRef<ComponentRef<typeof View>, DaySelectorProps>(
  (
    {
      value,
      onChange,
      minDate,
      maxDate,
      formatLabel = formatDayValue,
      weekStartsOn,
      formatMonthName,
      formatWeekdayName,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const labels = useLabels();
    const [isOpen, setIsOpen] = useState(false);
    const previous = addDays(value, -1);
    const next = addDays(value, 1);
    const text = formatLabel(value);

    return (
      <View
        ref={ref}
        {...props}
        style={[
          styles.row,
          {
            paddingHorizontal: theme.spacing(0.5),
            borderRadius: theme.radius.pill,
            borderColor: theme.colors.divider,
          },
          style,
        ]}
      >
        <IconButton
          icon="chevron-back"
          mirrorInRtl
          color="primary"
          label={labels.previousDay}
          onPress={() => onChange(previous)}
          disabled={isDayOutOfRange(previous, minDate)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${labels.openCalendar}: ${text}`}
          onPress={() => setIsOpen(true)}
          style={({ pressed }) => [
            styles.label,
            {
              gap: theme.spacing(1),
              minHeight: theme.sizes.touchTarget,
              paddingHorizontal: theme.spacing(1),
              borderRadius: theme.radius.row,
              backgroundColor: pressed ? theme.colors.action.selected : 'transparent',
            },
          ]}
        >
          <Icon icon="calendar-outline" size={14} />
          <AppText weight="semibold" numberOfLines={1} style={styles.date}>
            {text}
          </AppText>
        </Pressable>
        <IconButton
          icon="chevron-forward"
          mirrorInRtl
          color="primary"
          label={labels.nextDay}
          onPress={() => onChange(next)}
          disabled={isDayOutOfRange(next, undefined, maxDate)}
        />
        {isOpen && (
          <CalendarDialog
            title={labels.openCalendar}
            closeDialog={() => setIsOpen(false)}
            value={value}
            minDate={minDate}
            maxDate={maxDate}
            weekStartsOn={weekStartsOn}
            formatMonthName={formatMonthName}
            formatWeekdayName={formatWeekdayName}
            onSelect={day => {
              onChange(day);
              setIsOpen(false);
            }}
          />
        )}
      </View>
    );
  }
);

DaySelector.displayName = 'DaySelector';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1 },
  label: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
  date: { flexShrink: 1 },
});

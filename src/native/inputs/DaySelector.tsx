import { type ComponentRef, forwardRef, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { CalendarPanel, type CalendarProps } from './CalendarDialog';
import { addDays, formatDayValue, isDayOutOfRange } from './dateValue';
import { type Anchor, Dropdown } from './Dropdown';

const MENU_WIDTH = 320;
const MENU_HEIGHT = 380;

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
 * Steps through days with arrows, or jumps to one from a calendar that opens as a menu under the date.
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
    const [anchor, setAnchor] = useState<Anchor>();
    const labelRef = useRef<ComponentRef<typeof View>>(null);
    const previous = addDays(value, -1);
    const next = addDays(value, 1);
    const text = formatLabel(value);

    // The menu is placed from the date's position, so it is measured before it opens.
    const open = () => {
      labelRef.current?.measureInWindow((x, y, width, height) =>
        setAnchor({ x, y, width, height })
      );
    };

    const close = () => setAnchor(undefined);

    return (
      <View
        ref={ref}
        {...props}
        style={[
          styles.row,
          {
            paddingHorizontal: theme.spacing(0.5),
            // Lyra's 20: a softer end than a full pill on a row this tall.
            borderRadius: theme.radius.dialog,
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
          ref={labelRef}
          onPress={open}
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
        {anchor && (
          <Dropdown anchor={anchor} close={close} width={MENU_WIDTH} maxHeight={MENU_HEIGHT}>
            <ScrollView contentContainerStyle={{ padding: theme.spacing(1) }}>
              <CalendarPanel
                isMenu
                value={value}
                minDate={minDate}
                maxDate={maxDate}
                weekStartsOn={weekStartsOn}
                formatMonthName={formatMonthName}
                formatWeekdayName={formatWeekdayName}
                onSelect={day => {
                  onChange(day);
                  close();
                }}
              />
            </ScrollView>
          </Dropdown>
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

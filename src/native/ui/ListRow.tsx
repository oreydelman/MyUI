import type { ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Leading visual, usually an `IconFrame`. */
  icon?: ReactNode;
  /** Emphasized trailing value. It never shrinks. */
  value?: ReactNode;
  /** Makes the whole row a button. Don't put other controls in a pressable row. */
  onPress?: () => void;
  /** Control after the value, for rows without `onPress`. */
  endAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * One row of a list: icon, title and subtitle, trailing value.
 *
 * @example
 * <ListRow icon={<IconFrame icon="paw-outline" />} title="Feed the cat" subtitle="Daily"
 *   onPress={open} />
 */
export const ListRow = ({
  title,
  subtitle,
  icon,
  value,
  onPress,
  endAction,
  style,
}: ListRowProps) => {
  const theme = useTheme();
  const content = (
    <>
      {icon}
      <View style={styles.text}>
        <AppText variant="body2" weight="medium" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle !== undefined && (
          <AppText variant="caption" color="text.secondary" numberOfLines={1}>
            {subtitle}
          </AppText>
        )}
      </View>
      {typeof value === 'string' || typeof value === 'number' ? (
        <AppText weight="bold" style={styles.value}>
          {value}
        </AppText>
      ) : (
        value
      )}
      {endAction}
    </>
  );
  const rowStyle: StyleProp<ViewStyle> = [
    styles.row,
    {
      gap: theme.spacing(1.5),
      paddingHorizontal: theme.spacing(1),
      paddingVertical: theme.spacing(0.75),
      minHeight: theme.sizes.touchTarget,
      borderRadius: theme.radius.control,
    },
  ];

  if (!onPress) {
    return <View style={[rowStyle, style]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        rowStyle,
        pressed && { backgroundColor: getPressTint(theme) },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  text: { flex: 1, minWidth: 0 },
  value: { flexShrink: 0 },
});

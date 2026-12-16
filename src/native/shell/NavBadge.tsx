import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

const MAX_COUNT = 99;
const SIZE = 20;

interface NavBadgeProps {
  badge: string | number | undefined;
  /** `row` is the rounded tag of a menu row, `count` the circle on a tab icon. */
  variant: 'row' | 'count';
  style?: StyleProp<ViewStyle>;
}

export const NavBadge = ({ badge, variant, style }: NavBadgeProps) => {
  const theme = useTheme();

  if (!badge) {
    return null;
  }

  return (
    <View
      style={[
        styles.badge,
        {
          paddingHorizontal: variant === 'row' ? 8 : 6,
          borderRadius: variant === 'row' ? theme.radius.control : theme.radius.pill,
          backgroundColor: theme.colors.primary.main,
        },
        style,
      ]}
    >
      <AppText
        variant="caption"
        weight="medium"
        color={theme.colors.primary.contrastText}
        numberOfLines={1}
        style={variant === 'row' ? styles.rowText : styles.countText}
      >
        {typeof badge === 'number' && badge > MAX_COUNT ? `${MAX_COUNT}+` : badge}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    minWidth: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { fontSize: 10.4, lineHeight: 14 },
  countText: { fontSize: 12, lineHeight: 14 },
});

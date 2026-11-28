import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

const MAX_COUNT = 99;
const SIZE = 18;

interface NavBadgeProps {
  badge: string | number | undefined;
  style?: StyleProp<ViewStyle>;
}

export const NavBadge = ({ badge, style }: NavBadgeProps) => {
  const theme = useTheme();

  if (!badge) {
    return null;
  }

  return (
    <View
      style={[
        styles.badge,
        { borderRadius: theme.radius.pill, backgroundColor: theme.colors.primary.main },
        style,
      ]}
    >
      <AppText
        variant="caption"
        weight="semibold"
        color={theme.colors.primary.contrastText}
        numberOfLines={1}
        style={styles.text}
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
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { fontSize: 10, lineHeight: 14 },
});

import { type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { NavBadge } from './NavBadge';
import { getItemAccessibilityLabel, getItemIcon, type NavItem } from './navigation';

interface BottomNavItemProps {
  item: NavItem;
  isActive: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

export const BottomNavItem = ({ item, isActive, onPress, onLayout }: BottomNavItemProps) => {
  const theme = useTheme();
  const color = isActive ? 'primary' : 'text.secondary';

  return (
    <Pressable
      testID={`bottom-nav-item-${item.route}`}
      accessibilityRole="tab"
      accessibilityLabel={getItemAccessibilityLabel(item)}
      accessibilityState={{ selected: isActive }}
      onPress={onPress}
      onLayout={onLayout}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}
    >
      <View>
        <Icon icon={getItemIcon(item, isActive)} size={24} color={color} />
        <NavBadge variant="count" badge={item.badge} style={styles.badge} />
      </View>
      <AppText
        variant="caption"
        weight={isActive ? 'bold' : 'medium'}
        color={color}
        numberOfLines={1}
        style={[styles.label, { paddingHorizontal: theme.spacing(0.5) }]}
      >
        {item.title}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  item: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pressed: { opacity: 0.7 },
  badge: { position: 'absolute', top: -7, start: 11 },
  label: { fontSize: 10, lineHeight: 12, maxWidth: '100%' },
});

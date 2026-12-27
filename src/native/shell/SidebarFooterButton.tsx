import { type ComponentRef, forwardRef } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type View,
  type ViewStyle,
} from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';
import { useSidebar } from './SidebarContext';

export interface SidebarFooterButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: IconSource;
  label: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * A quiet action row for the side panel's footer. Shows only its icon when the panel is collapsed.
 *
 * @example
 * <SidebarFooterButton icon="chatbox-outline" label={t('feedback')} onPress={openFeedback} />
 */
export const SidebarFooterButton = forwardRef<ComponentRef<typeof View>, SidebarFooterButtonProps>(
  ({ icon, label, style, ...props }, ref) => {
    const theme = useTheme();
    const { expanded } = useSidebar();

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        {...props}
        style={({ pressed }) => [
          styles.row,
          {
            minHeight: theme.sizes.touchTarget,
            marginHorizontal: theme.spacing(expanded ? 2 : 1),
            paddingHorizontal: expanded ? theme.spacing(2) : 0,
            gap: theme.spacing(2),
            borderRadius: theme.radius.row,
            justifyContent: expanded ? 'flex-start' : 'center',
            backgroundColor: pressed ? getPressTint(theme) : 'transparent',
          },
          style,
        ]}
      >
        <Icon icon={icon} size={20} color="text.secondary" />
        {expanded && (
          <AppText color="text.secondary" numberOfLines={1} style={styles.label}>
            {label}
          </AppText>
        )}
      </Pressable>
    );
  }
);

SidebarFooterButton.displayName = 'SidebarFooterButton';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { flexShrink: 1 },
});

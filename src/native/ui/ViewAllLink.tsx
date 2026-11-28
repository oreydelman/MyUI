import { type ComponentRef, forwardRef } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type View,
  type ViewStyle,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

export interface ViewAllLinkProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Navigate here: the library has no router dependency. */
  onPress: NonNullable<PressableProps['onPress']>;
  /** Defaults to the `viewAll` label. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * The small "See all" link in a section header.
 *
 * @example
 * <ViewAllLink onPress={() => router.push('/tasks')} />
 */
export const ViewAllLink = forwardRef<ComponentRef<typeof View>, ViewAllLinkProps>(
  ({ label, style, ...props }, ref) => {
    const theme = useTheme();
    const labels = useLabels();
    const text = label ?? labels.viewAll;

    return (
      <Pressable
        ref={ref}
        accessibilityRole="link"
        accessibilityLabel={text}
        {...props}
        style={({ pressed }) => [
          styles.link,
          {
            minHeight: theme.sizes.touchTarget,
            minWidth: theme.sizes.touchTarget,
            opacity: pressed ? 0.7 : 1,
          },
          style,
        ]}
      >
        <AppText variant="button" color="primary" numberOfLines={1}>
          {text}
        </AppText>
      </Pressable>
    );
  }
);

ViewAllLink.displayName = 'ViewAllLink';

const styles = StyleSheet.create({
  link: { flexShrink: 0, justifyContent: 'center', alignItems: 'flex-end' },
});

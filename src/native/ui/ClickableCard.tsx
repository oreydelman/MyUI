import { type ComponentRef, forwardRef, type ReactNode } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useIsMobile } from '../hooks/breakpoints';
import { usePress } from '../hooks/usePress';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';

export interface ClickableCardProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Usually opens the editor. */
  onPress: NonNullable<PressableProps['onPress']>;
  /** Border color while pressed, e.g. the entity's own color. */
  accentColor?: ThemeColor;
  /** Marks the card as the main one: a tinted surface and a colored border, not a bigger card. */
  isHighlighted?: boolean;
  /**
   * A control at the top end, usually a `MenuTriggerButton`. It sits outside the pressable area,
   * so screen readers can reach it.
   */
  action?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * An entity card: press to edit, with secondary actions in the `action` slot.
 *
 * @example
 * <ClickableCard onPress={edit} action={<MenuTriggerButton onPress={openMenu} />}>
 *   <AppText>Groceries</AppText>
 * </ClickableCard>
 */
export const ClickableCard = forwardRef<ComponentRef<typeof View>, ClickableCardProps>(
  ({ accentColor = 'primary', isHighlighted = false, action, children, style, ...props }, ref) => {
    const { scaleStyle, pressHandlers } = usePress('card', props);
    const theme = useTheme();
    const isMobile = useIsMobile();
    const padding = theme.spacing(isMobile ? 2 : 2.5);
    const accent = resolveThemeColor(theme, accentColor);

    return (
      <Animated.View
        style={[
          styles.card,
          {
            borderRadius: theme.radius.card,
            borderColor: isHighlighted ? alpha(accent, 0.42) : theme.colors.divider,
            backgroundColor: isHighlighted ? alpha(accent, 0.1) : theme.colors.background.paper,
            boxShadow: theme.shadows[1],
          },
          scaleStyle,
          style,
        ]}
      >
        <Pressable
          ref={ref}
          accessibilityRole="button"
          {...props}
          {...pressHandlers}
          style={styles.body}
        >
          {({ pressed }) => (
            <>
              <View style={{ padding }}>{children}</View>
              {pressed && (
                <View
                  style={[styles.outline, { borderColor: accent, borderRadius: theme.radius.card }]}
                />
              )}
            </>
          )}
        </Pressable>
        {action !== undefined && (
          <View style={{ paddingTop: padding, paddingEnd: padding }}>{action}</View>
        )}
      </Animated.View>
    );
  }
);

ClickableCard.displayName = 'ClickableCard';

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, flexGrow: 1 },
  body: { flex: 1, alignSelf: 'stretch' },
  outline: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    borderWidth: 1,
    pointerEvents: 'none',
  },
});

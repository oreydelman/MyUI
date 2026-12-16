import { useState } from 'react';
import {
  Pressable,
  type PressableProps,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { breakpoints } from '../../core/theme/tokens';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

export interface FabAction {
  icon: IconSource;
  label: string;
  onPress: () => void;
}

export interface ActionFabProps {
  /** The single action. */
  onPress?: () => void;
  /** Two or more actions turn the button into an expanding list. */
  actions?: FabAction[];
  /** Accessible name of the button. */
  label?: string;
  icon?: IconSource;
  /** Hidden below this breakpoint, e.g. `md` where the bottom navigation holds the action. */
  hideBelow?: keyof typeof breakpoints;
  /**
   * Distance from the bottom of the parent. Defaults to clearing the bottom navigation (below 900
   * points) and the safe area. Set it when the parent already ends above them.
   */
  bottomOffset?: number;
  /** Extra props of the single-action button, e.g. a `testID` for a guided tour. */
  buttonProps?: Omit<PressableProps, 'onPress' | 'children' | 'style'>;
}

/**
 * Floating create button. Render it as a direct child of the screen's root view.
 *
 * @example
 * <ActionFab onPress={openCreate} />
 */
export const ActionFab = ({
  onPress,
  actions,
  label,
  icon,
  hideBelow,
  bottomOffset,
  buttonProps,
}: ActionFabProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const isSmallScreen = useIsSmallScreen();
  const { width } = useWindowDimensions();
  const [isExpanded, setIsExpanded] = useState(false);

  if (hideBelow && width < breakpoints[hideBelow]) {
    return null;
  }

  const isDial = actions !== undefined && actions.length > 1;
  const name = label ?? (isDial ? labels.quickActions : (actions?.[0]?.label ?? labels.create));
  const clearance = isSmallScreen
    ? theme.sizes.bottomNavHeight + theme.spacing(2)
    : theme.spacing(3);
  const surface = { boxShadow: theme.shadows[3] };

  return (
    <>
      {isDial && isExpanded && (
        <Pressable
          testID="fab-backdrop"
          accessibilityRole="button"
          accessibilityLabel={labels.close}
          onPress={() => setIsExpanded(false)}
          style={[styles.backdrop, { backgroundColor: theme.colors.backdrop }]}
        />
      )}
      <View
        style={[
          styles.position,
          {
            bottom: bottomOffset ?? insets.bottom + clearance,
            end: theme.spacing(3),
            gap: theme.spacing(1.5),
          },
        ]}
      >
        {isDial &&
          isExpanded &&
          actions.map(action => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={() => {
                setIsExpanded(false);
                action.onPress();
              }}
              style={({ pressed }) => [
                styles.action,
                {
                  gap: theme.spacing(1.5),
                  // Centers the small circle over the main button.
                  marginEnd: (theme.sizes.fab - theme.sizes.touchTarget) / 2,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  surface,
                  {
                    paddingHorizontal: theme.spacing(1.5),
                    paddingVertical: theme.spacing(0.5),
                    borderRadius: theme.radius.control,
                    backgroundColor: theme.colors.background.paper,
                  },
                ]}
              >
                <AppText variant="body2" numberOfLines={1}>
                  {action.label}
                </AppText>
              </View>
              <View
                style={[
                  styles.circle,
                  surface,
                  {
                    width: theme.sizes.touchTarget,
                    height: theme.sizes.touchTarget,
                    borderRadius: theme.sizes.touchTarget / 2,
                    backgroundColor: theme.colors.background.paper,
                  },
                ]}
              >
                <Icon icon={action.icon} />
              </View>
            </Pressable>
          ))}
        <Pressable
          {...(!isDial && buttonProps)}
          accessibilityRole="button"
          accessibilityLabel={name}
          accessibilityState={isDial ? { expanded: isExpanded } : undefined}
          onPress={
            isDial ? () => setIsExpanded(previous => !previous) : (onPress ?? actions?.[0]?.onPress)
          }
          style={({ pressed }) => [
            styles.circle,
            surface,
            {
              width: theme.sizes.fab,
              height: theme.sizes.fab,
              borderRadius: theme.sizes.fab / 2,
              backgroundColor: theme.colors.primary.main,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Icon
            icon={isDial && isExpanded ? 'close' : (icon ?? 'add')}
            size={26}
            color="primary.contrastText"
          />
        </Pressable>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, zIndex: 800 },
  position: { position: 'absolute', alignItems: 'flex-end', zIndex: 801 },
  action: { flexDirection: 'row', alignItems: 'center' },
  circle: { alignItems: 'center', justifyContent: 'center' },
});

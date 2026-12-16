import { type ComponentRef, forwardRef, useState } from 'react';
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableProps,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePageHeaderState } from '../../core/pageHeader/PageHeaderContext';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { BottomNavItem } from './BottomNavItem';
import { findShellItem, type NavItem } from './navigation';
import { AddIcon } from './shellIcons';
import { useCreateButtonTransition } from './useCreateButtonTransition';
import { useSideInsets } from './useSideInsets';
import { useSlidingValue } from './useSlidingValue';

const INDICATOR_INSET_BLOCK = 7;
const INDICATOR_INSET_INLINE = 8;
const FAB_RAISE = 18;

export interface BottomNavProps extends Omit<ViewProps, 'children'> {
  /** Two to five destinations. */
  items: NavItem[];
  pathname: string;
  onNavigate: (route: string) => void;
  /** False never shows the create button, whatever the screen registered. */
  showCreateButton?: boolean;
  /** Accessible name of the create button. Defaults to the `create` label. */
  createLabel?: string;
  createIcon?: IconSource;
  /** Extra props of the create button, e.g. a `testID` for a guided tour. */
  createButtonProps?: Omit<PressableProps, 'onPress' | 'children' | 'style'>;
}

interface ItemFrame {
  x: number;
  width: number;
}

/**
 * Phone tab bar with a sliding indicator and a raised create button that runs the screen's
 * `usePrimaryAction`. Renders nothing from 900 points up. `AppShell` renders it for you.
 *
 * @example
 * <BottomNav items={tabs} pathname={pathname} onNavigate={go} showCreateButton={false} />
 */
export const BottomNav = forwardRef<ComponentRef<typeof View>, BottomNavProps>(
  (
    {
      items,
      pathname,
      onNavigate,
      showCreateButton = true,
      createLabel,
      createIcon = AddIcon,
      createButtonProps,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const labels = useLabels();
    const insets = useInsets();
    const sideInsets = useSideInsets();
    const isSmallScreen = useIsSmallScreen();
    const { primaryAction } = usePageHeaderState();
    const [frames, setFrames] = useState<Record<string, ItemFrame>>({});
    const action = showCreateButton ? primaryAction : null;
    const { isPresent, share } = useCreateButtonTransition(action !== null);
    const [anchor, setAnchor] = useState<number | null>(null);

    const activeItem = findShellItem(items, pathname);
    const frame = activeItem ? frames[activeItem.route] : undefined;
    // `x` from `onLayout` and `translateX` share one physical axis, while `start` flips with the
    // direction. Moving by the distance between two measured positions is right either way.
    const target = frame && anchor !== null ? frame.x + INDICATOR_INSET_INLINE - anchor : null;
    const translateX = useSlidingValue(target, activeItem?.route);

    if (!isSmallScreen) {
      return null;
    }

    const half = Math.ceil(items.length / 2);
    // Items share one width, so any measured one sizes the pill before an item is active.
    const itemWidth = (frame ?? Object.values(frames)[0])?.width ?? 0;
    const pillWidth = Math.max(0, itemWidth - INDICATOR_INSET_INLINE * 2);

    const measureItem = (route: string) => (event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;

      setFrames(previous =>
        previous[route]?.x === x && previous[route]?.width === width
          ? previous
          : { ...previous, [route]: { x, width } }
      );
    };

    const renderItem = (item: NavItem) => (
      <BottomNavItem
        key={item.route}
        item={item}
        isActive={item === activeItem}
        onPress={() => onNavigate(item.route)}
        onLayout={measureItem(item.route)}
      />
    );

    return (
      <View
        ref={ref}
        testID="bottom-nav"
        {...props}
        style={[
          styles.container,
          {
            paddingBottom: insets.bottom,
            paddingStart: sideInsets.start,
            paddingEnd: sideInsets.end,
            borderTopColor: theme.colors.divider,
            backgroundColor: theme.colors.background.paper,
          },
          style,
        ]}
      >
        <View
          accessibilityRole="tablist"
          accessibilityLabel={labels.mainNavigation}
          style={[styles.bar, { height: theme.sizes.bottomNavHeight }]}
        >
          <Animated.View
            testID="bottom-nav-indicator"
            pointerEvents="none"
            onLayout={event => setAnchor(event.nativeEvent.layout.x)}
            style={[
              styles.indicator,
              {
                width: pillWidth,
                height: theme.sizes.bottomNavHeight - INDICATOR_INSET_BLOCK * 2,
                borderRadius: theme.radius.indicator,
                backgroundColor: alpha(theme.colors.primary.main, 0.16),
                opacity: target === null ? 0 : 1,
                transform: [{ translateX }],
              },
            ]}
          />
          {items.slice(0, half).map(renderItem)}
          {/* Grows from nothing to a full column, so the tabs share the bar evenly without it. */}
          {isPresent && (
            <Animated.View
              testID="bottom-nav-center"
              style={[styles.centerSlot, { flexGrow: share }]}
            >
              <Animated.View style={{ opacity: share, transform: [{ scale: share }] }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={createLabel ?? labels.create}
                  {...createButtonProps}
                  disabled={action === null}
                  onPress={action ?? undefined}
                  style={({ pressed }) => [
                    styles.fab,
                    {
                      width: theme.sizes.fab,
                      height: theme.sizes.fab,
                      borderRadius: theme.sizes.fab / 2,
                      backgroundColor: theme.colors.primary.main,
                      boxShadow: `0px 6px 16px ${alpha(theme.colors.primary.main, 0.45)}`,
                      transform: [{ translateY: -FAB_RAISE }, { scale: pressed ? 0.92 : 1 }],
                    },
                  ]}
                >
                  <Icon icon={createIcon} size={24} color={theme.colors.primary.contrastText} />
                </Pressable>
              </Animated.View>
            </Animated.View>
          )}
          {items.slice(half).map(renderItem)}
        </View>
      </View>
    );
  }
);

BottomNav.displayName = 'BottomNav';

const styles = StyleSheet.create({
  container: { borderTopWidth: 1, overflow: 'visible' },
  bar: { flexDirection: 'row', alignItems: 'stretch', overflow: 'visible' },
  indicator: { position: 'absolute', top: INDICATOR_INSET_BLOCK, start: 0 },
  centerSlot: {
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: { alignItems: 'center', justifyContent: 'center' },
});

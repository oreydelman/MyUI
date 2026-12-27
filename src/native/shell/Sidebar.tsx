import { type ComponentRef, forwardRef, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, type View, type ViewProps } from 'react-native';

import { isCollapsibleSection } from '../../core/navigation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';
import { findShellItem, type NavSection } from './navigation';
import { type NavHighlight, NavList } from './NavList';
import { SidebarContext } from './SidebarContext';
import { SidebarFrame, type SidebarSlots } from './SidebarFrame';
import { useSideInsets } from './useSideInsets';

export interface SidebarProps extends Omit<ViewProps, 'children'>, SidebarSlots {
  sections: NavSection[];
  pathname: string;
  onNavigate: (route: string) => void;
  /** False collapses the panel to icons. */
  expanded?: boolean;
  /** `sliding` moves one highlight between rows; `simple` only paints the active row. */
  highlight?: NavHighlight;
}

/** Groups start closed and open by themselves when the current screen is one of their items. */
const useGroupToggles = (activeGroupId: string | undefined, pathname: string) => {
  const [openIds, setOpenIds] = useState<string[]>(activeGroupId ? [activeGroupId] : []);

  useEffect(() => {
    if (activeGroupId) {
      setOpenIds(ids => (ids.includes(activeGroupId) ? ids : [...ids, activeGroupId]));
    }
  }, [activeGroupId, pathname]);

  const toggle = (id: string) =>
    setOpenIds(ids => (ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]));

  return { openIds, toggle };
};

const useAnimatedWidth = (width: number) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [value] = useState(() => new Animated.Value(width));

  useEffect(() => {
    if (reduceMotion) {
      value.setValue(width);

      return;
    }

    const animation = Animated.timing(value, {
      toValue: width,
      duration: theme.duration.slow,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      // Width is a layout property.
      useNativeDriver: false,
    });

    animation.start();

    return () => animation.stop();
  }, [width, reduceMotion, value, theme.duration.slow]);

  return value;
};

/**
 * The wide-screen side panel: 255 wide, 64 collapsed. `AppShell` renders it from 900 points up.
 *
 * @example
 * <Sidebar sections={sections} pathname={pathname} onNavigate={go} expanded={isExpanded} />
 */
export const Sidebar = forwardRef<ComponentRef<typeof View>, SidebarProps>(
  (
    {
      sections,
      pathname,
      onNavigate,
      expanded = true,
      highlight = 'sliding',
      brand,
      headerContent,
      footer,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const { start } = useSideInsets();
    const width = useAnimatedWidth(
      start + (expanded ? theme.sizes.sidebarWidth : theme.sizes.sidebarCollapsedWidth)
    );

    const activeItem = findShellItem(
      sections.flatMap(section => section.items),
      pathname
    );
    const { openIds, toggle } = useGroupToggles(
      sections.find(
        section => isCollapsibleSection(section) && activeItem && section.items.includes(activeItem)
      )?.id,
      pathname
    );

    const context = useMemo(
      () => ({ expanded, isDrawer: false, closeDrawer: () => {} }),
      [expanded]
    );

    return (
      <Animated.View
        ref={ref}
        testID="sidebar"
        {...props}
        style={[
          styles.panel,
          {
            width,
            paddingStart: start,
            borderEndColor: theme.colors.divider,
            backgroundColor: theme.colors.background.paper,
          },
          style,
        ]}
      >
        <SidebarContext.Provider value={context}>
          <SidebarFrame
            brand={brand}
            headerContent={headerContent}
            footer={footer}
            onNavigate={onNavigate}
          >
            <NavList
              sections={sections}
              pathname={pathname}
              onNavigate={onNavigate}
              highlight={highlight}
              // The collapsed panel has no toggle rows, so every section shows its items there.
              isSectionOpen={section =>
                !expanded || !isCollapsibleSection(section) || openIds.includes(section.id)
              }
              onToggleSection={toggle}
            />
          </SidebarFrame>
        </SidebarContext.Provider>
      </Animated.View>
    );
  }
);

Sidebar.displayName = 'Sidebar';

const styles = StyleSheet.create({
  panel: { flexShrink: 0, borderEndWidth: 1, overflow: 'hidden' },
});

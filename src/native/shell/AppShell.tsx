import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { PageHeaderProvider } from '../../core/pageHeader/PageHeaderContext';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { type ColorModeStorage, useTheme } from '../theme/AppThemeProvider';
import { AppHeader, type AppHeaderProps } from './AppHeader';
import { BackActionProvider } from './BackAction';
import { BottomNav, type BottomNavProps } from './BottomNav';
import { Drawer } from './Drawer';
import { DrawerContext } from './DrawerContext';
import { useOpenSwipe } from './drawerSwipe';
import type { AppNavigation } from './navigation';
import type { NavHighlight } from './NavList';
import { Sidebar } from './Sidebar';
import type { SidebarSlots } from './SidebarFrame';

export interface AppShellSidebarOptions extends SidebarSlots {
  /** Applies to the side panel and the drawer. */
  highlight?: NavHighlight;
  /** Remembers which drawer sections the user collapsed, e.g. `AsyncStorage`. Keep it stable. */
  storage?: ColorModeStorage;
  storageKey?: string;
}

export interface AppShellProps
  extends
    Pick<AppHeaderProps, 'showThemeToggle' | 'showTitleOnMobile' | 'backLabel'>,
    Pick<BottomNavProps, 'showCreateButton' | 'createLabel' | 'createIcon' | 'createButtonProps'> {
  navigation: AppNavigation;
  /** The current path, from the app's router. */
  pathname: string;
  onNavigate: (route: string) => void;
  /** Brand, slots and options of the side panel and the drawer. */
  sidebar?: AppShellSidebarOptions;
  /** Slot at the end of the header. */
  headerEnd?: ReactNode;
  defaultSidebarExpanded?: boolean;
  /** The current screen. */
  children: ReactNode;
}

const useDrawerState = (isAvailable: boolean, pathname: string) => {
  const [isOpen, setIsOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  // A route change from elsewhere, or growing into the wide layout, dismisses the drawer.
  if (lastPathname !== pathname || (isOpen && !isAvailable)) {
    setLastPathname(pathname);
    setIsOpen(false);
  }

  const actions = useMemo(
    () => ({ open: () => setIsOpen(true), close: () => setIsOpen(false) }),
    []
  );
  // The newest claim wins; releasing an older one leaves a newer one in place.
  const [edgeClaim, setEdgeClaim] = useState<{ onOpen: () => void } | null>(null);
  const claimEdgeSwipe = useCallback((onOpen: () => void) => {
    const claim = { onOpen };
    setEdgeClaim(claim);

    return () => setEdgeClaim(current => (current === claim ? null : current));
  }, []);

  const controls = useMemo(
    () => ({
      isAvailable,
      isOpen: isAvailable && isOpen,
      openDrawer: () => {
        if (isAvailable) {
          actions.open();
        }
      },
      closeDrawer: actions.close,
      claimEdgeSwipe,
    }),
    [isAvailable, isOpen, actions, claimEdgeSwipe]
  );

  return { ...controls, controls, edgeClaim };
};

/**
 * The whole application frame, driven by any router. Below 900 points: header, screen, bottom bar
 * and drawer, which also opens with a swipe from just inside the start edge (a screen can take
 * that swipe for its own side sheet, see `SideSheet`'s `onOpen`). From 900: a collapsible side panel, header and screen. Includes the page header
 * provider.
 *
 * @example
 * <AppShell navigation={navigation} pathname={usePathname()} onNavigate={router.navigate}>
 *   <Slot />
 * </AppShell>
 */
export const AppShell = ({
  navigation,
  pathname,
  onNavigate,
  sidebar,
  headerEnd,
  showThemeToggle,
  showTitleOnMobile,
  backLabel,
  showCreateButton,
  createLabel,
  createIcon,
  createButtonProps,
  defaultSidebarExpanded = true,
  children,
}: AppShellProps) => {
  const theme = useTheme();
  const insets = useInsets();
  const isSmallScreen = useIsSmallScreen();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(defaultSidebarExpanded);
  const drawerSections = navigation.drawer ?? navigation.sidebar;
  const drawer = useDrawerState(isSmallScreen && drawerSections.length > 0, pathname);
  const { storage, storageKey, ...shared } = sidebar ?? {};
  const { width: screenWidth } = useWindowDimensions();
  const { edgeClaim } = drawer;
  const openSwipe = useOpenSwipe({
    isEnabled: edgeClaim !== null || (drawer.isAvailable && !drawer.isOpen),
    isRtl: theme.direction === 'rtl',
    screenWidth,
    onOpen: edgeClaim?.onOpen ?? drawer.openDrawer,
  });

  // The screen keeps its place in the tree in both layouts, so rotating never remounts it.
  return (
    <PageHeaderProvider>
      <BackActionProvider>
        <DrawerContext.Provider value={drawer.controls}>
          <View style={[styles.shell, { backgroundColor: theme.colors.background.default }]}>
            {!isSmallScreen && (
              <Sidebar
                {...shared}
                sections={navigation.sidebar}
                pathname={pathname}
                onNavigate={onNavigate}
                expanded={isSidebarExpanded}
              />
            )}
            <View style={styles.main} {...openSwipe}>
              <AppHeader
                onMenuPress={drawer.isAvailable ? drawer.openDrawer : undefined}
                onToggleSidebar={() => setIsSidebarExpanded(previous => !previous)}
                sidebarExpanded={isSidebarExpanded}
                end={headerEnd}
                showThemeToggle={showThemeToggle}
                showTitleOnMobile={showTitleOnMobile}
                backLabel={backLabel}
              />
              <View style={[styles.content, !isSmallScreen && { paddingBottom: insets.bottom }]}>
                {children}
              </View>
              <BottomNav
                items={navigation.bottom}
                pathname={pathname}
                onNavigate={onNavigate}
                showCreateButton={showCreateButton}
                createLabel={createLabel}
                createIcon={createIcon}
                createButtonProps={createButtonProps}
              />
            </View>
            {drawer.isAvailable && (
              <Drawer
                {...shared}
                storage={storage}
                storageKey={storageKey}
                sections={drawerSections}
                pathname={pathname}
                onNavigate={onNavigate}
                isOpen={drawer.isOpen}
                onClose={drawer.closeDrawer}
              />
            )}
          </View>
        </DrawerContext.Provider>
      </BackActionProvider>
    </PageHeaderProvider>
  );
};

const styles = StyleSheet.create({
  shell: { flex: 1, flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  content: { flex: 1, minHeight: 0 },
});

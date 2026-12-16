import { type ReactNode, useState } from 'react';
import { Outlet } from 'react-router-dom';

import { useOpen } from '../../core/hooks/useOpen';
import { PageHeaderProvider } from '../../core/pageHeader/PageHeaderContext';
import { Column } from '../layout/Column';
import { Row } from '../layout/Row';
import { BottomNav, type BottomNavProps } from './bottomNav/BottomNav';
import { NavBar } from './NavBar';
import type { NavItem, NavSection } from './navigation';
import { Sidebar, type SidebarProps } from './sidebar/Sidebar';

export interface AppNavigation {
  /** Desktop sidebar. */
  sidebar: NavSection[];
  /** Mobile drawer. Defaults to `sidebar`. */
  drawer?: NavSection[];
  /** Mobile bottom bar, ideally four items. */
  bottom: NavItem[];
}

export interface AppLayoutProps extends Pick<
  BottomNavProps,
  'createLabel' | 'createIcon' | 'createButtonProps'
> {
  navigation: AppNavigation;
  /** Logo, slots and storage key of the sidebar. */
  sidebar?: Pick<SidebarProps, 'brand' | 'headerContent' | 'footer' | 'storageKey'>;
  /** Slot at the end of the top bar. */
  navBarEnd?: ReactNode;
  showThemeToggle?: boolean;
  defaultSidebarExpanded?: boolean;
  /** The page. Defaults to the router's `<Outlet />`. */
  children?: ReactNode;
}

/**
 * The whole application shell: sidebar or drawer, top bar, the single page scroller and the mobile
 * bottom navigation.
 *
 * @example
 * <Route element={<AppLayout navigation={navigation} sidebar={{ brand }} />}>
 *   <Route path="/home" element={<HomePage />} />
 * </Route>
 */
export const AppLayout = ({
  navigation,
  sidebar,
  navBarEnd,
  showThemeToggle,
  defaultSidebarExpanded = true,
  createLabel,
  createIcon,
  createButtonProps,
  children,
}: AppLayoutProps) => {
  const [mobileOpen, openMobile, closeMobile] = useOpen();
  const [sidebarExpanded, setSidebarExpanded] = useState(defaultSidebarExpanded);

  return (
    <PageHeaderProvider>
      <Row height="100dvh" width="100%" overflow="hidden">
        <Sidebar
          {...sidebar}
          sections={navigation.sidebar}
          drawerSections={navigation.drawer}
          expanded={sidebarExpanded}
          mobileOpen={mobileOpen}
          onMobileOpen={openMobile}
          onMobileClose={closeMobile}
        />
        <Column width="100%" minWidth={0} minHeight={0} overflow="hidden">
          <NavBar
            onMobileOpen={openMobile}
            sidebarExpanded={sidebarExpanded}
            onToggleSidebar={() => setSidebarExpanded(previous => !previous)}
            end={navBarEnd}
            showThemeToggle={showThemeToggle}
          />
          <Column component="main" flex={1} minHeight={0} overflow="auto">
            {children ?? <Outlet />}
          </Column>
          <BottomNav
            items={navigation.bottom}
            createLabel={createLabel}
            createIcon={createIcon}
            createButtonProps={createButtonProps}
          />
        </Column>
      </Row>
    </PageHeaderProvider>
  );
};

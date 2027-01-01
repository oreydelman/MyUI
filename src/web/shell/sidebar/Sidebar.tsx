import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';
import { type ReactNode, useMemo } from 'react';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { useIsSmallScreen } from '../../hooks/breakpoints';
import { useBackLayer } from '../../hooks/useBackLayer';
import { Column } from '../../layout/Column';
import { ScrollableColumn } from '../../layout/ScrollableColumn';
import { duration, easing, media, sizes } from '../../theme/tokens';
import type { NavSection } from '../navigation';
import { DesktopNavigation } from './DesktopNavigation';
import { DrawerNavigation } from './DrawerNavigation';
import { SidebarContext } from './SidebarContext';
import { type SidebarBrand, SidebarHeader } from './SidebarHeader';
import { useSwipeReleasePosition } from './useSwipeReleasePosition';

export interface SidebarProps {
  sections: NavSection[];
  /** What the drawer lists below `md`, typically only what the bottom navigation doesn't. */
  drawerSections?: NavSection[];
  brand?: SidebarBrand;
  /** Slot between the header and the navigation, e.g. a household switcher. */
  headerContent?: ReactNode;
  /** Slot pinned to the bottom, e.g. `SidebarFooterButton`s and the user menu. */
  footer?: ReactNode;
  expanded?: boolean;
  mobileOpen: boolean;
  onMobileOpen: () => void;
  onMobileClose: () => void;
  /** `localStorage` key remembering which drawer sections the user collapsed. */
  storageKey?: string;
}

const isIOS = () =>
  typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

/**
 * Config-driven navigation: a collapsible sidebar from `md` up, a swipeable drawer below it.
 * `AppLayout` renders it for you.
 *
 * @example
 * <Sidebar sections={sections} mobileOpen={isOpen} onMobileOpen={open} onMobileClose={close} />
 */
export const Sidebar = ({
  sections,
  drawerSections = sections,
  brand,
  headerContent,
  footer,
  expanded = true,
  mobileOpen,
  onMobileOpen,
  onMobileClose,
  storageKey = 'myui:collapsedSidebarSections',
}: SidebarProps) => {
  const isSmallScreen = useIsSmallScreen();
  const labels = useLabels();
  const isExpanded = isSmallScreen || expanded;
  const slideFromRelease = useSwipeReleasePosition();

  useBackLayer(isSmallScreen && mobileOpen, onMobileClose);

  const context = useMemo(
    () => ({
      expanded: isExpanded,
      isDrawer: isSmallScreen,
      closeDrawer: isSmallScreen ? onMobileClose : () => {},
    }),
    [isExpanded, isSmallScreen, onMobileClose]
  );

  const content = (
    <SidebarContext.Provider value={context}>
      <Column height="100%">
        <SidebarHeader brand={brand} />
        {headerContent}
        <ScrollableColumn flex={1} minHeight={0} component="nav" aria-label={labels.mainNavigation}>
          {isSmallScreen ? (
            <DrawerNavigation sections={drawerSections} storageKey={storageKey} />
          ) : (
            <DesktopNavigation sections={sections} />
          )}
        </ScrollableColumn>
        {footer}
      </Column>
    </SidebarContext.Provider>
  );

  if (isSmallScreen) {
    return (
      <SwipeableDrawer
        anchor="left"
        open={mobileOpen}
        onOpen={onMobileOpen}
        onClose={onMobileClose}
        disableBackdropTransition={!isIOS()}
        swipeAreaWidth={24}
        disableDiscovery={false}
        keepMounted
        slotProps={{
          paper: { sx: { width: sizes.drawerWidth, borderRadius: 0 } },
          transition: slideFromRelease,
        }}
      >
        {content}
      </SwipeableDrawer>
    );
  }

  const width = isExpanded ? sizes.sidebarWidth : sizes.sidebarCollapsedWidth;
  const widthTransition = {
    transition: `width ${duration.slow}ms ${easing.emphasized}`,
    [media.reducedMotion]: { transition: 'none' },
  };

  return (
    <Box component="aside" sx={{ width, flexShrink: 0, height: '100dvh', ...widthTransition }}>
      <Paper
        elevation={0}
        sx={{
          width,
          height: '100%',
          borderRadius: 0,
          borderRight: '1px solid',
          borderColor: 'divider',
          overflowX: 'hidden',
          ...widthTransition,
        }}
      >
        {content}
      </Paper>
    </Box>
  );
};

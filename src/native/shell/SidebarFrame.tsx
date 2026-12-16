import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { getCompactControlProps } from './compactControl';
import { CloseIcon } from './shellIcons';
import { useSidebar } from './SidebarContext';
import { RevealBottomContext, useRevealOnScroll } from './useRevealOnScroll';

export interface SidebarBrand {
  /** Shown in the expanded panel and the drawer, usually a `BrandLogo`. */
  logo: ReactNode;
  /** Shown in the collapsed panel, usually the icon alone at 40 points. */
  collapsedLogo?: ReactNode;
  /** Makes the logo navigate there. */
  homeRoute?: string;
}

export interface SidebarSlots {
  brand?: SidebarBrand;
  /** Between the brand header and the navigation. */
  headerContent?: ReactNode;
  /** Below the navigation, always visible. */
  footer?: ReactNode;
}

interface SidebarFrameProps extends SidebarSlots {
  onNavigate: (route: string) => void;
  /** The navigation list. */
  children: ReactNode;
}

/** The column shared by the side panel and the drawer: brand, slots and the scrolling list. */
export const SidebarFrame = ({
  brand,
  headerContent,
  footer,
  onNavigate,
  children,
}: SidebarFrameProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const { expanded, isDrawer, closeDrawer } = useSidebar();
  const logo = expanded ? brand?.logo : brand?.collapsedLogo;
  const homeRoute = brand?.homeRoute;
  const isMobile = useIsMobile();
  const { revealBottom, scrollProps } = useRevealOnScroll();
  const compact = getCompactControlProps(theme, theme.sizes.compactControl);

  return (
    <View style={[styles.fill, { paddingBottom: insets.bottom }]}>
      {logo || isDrawer ? (
        <View
          style={[
            styles.header,
            expanded
              ? {
                  height: theme.sizes.sidebarHeaderHeight + insets.top,
                  paddingTop: insets.top,
                  paddingHorizontal: theme.spacing(2),
                  gap: theme.spacing(1),
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.divider,
                  justifyContent: 'space-between',
                }
              : {
                  paddingTop: insets.top + theme.spacing(2),
                  paddingBottom: theme.spacing(2),
                  justifyContent: 'center',
                },
          ]}
        >
          {homeRoute ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => onNavigate(homeRoute)}
              style={[styles.logo, { minHeight: theme.sizes.touchTarget }]}
            >
              {logo}
            </Pressable>
          ) : (
            <View style={styles.logo}>{logo}</View>
          )}
          {isDrawer && isMobile && (
            <IconButton
              icon={CloseIcon}
              iconSize={20}
              color="action.active"
              label={labels.closeMenu}
              onPress={closeDrawer}
              hitSlop={compact.hitSlop}
              style={compact.style}
            />
          )}
        </View>
      ) : (
        <View style={{ height: insets.top }} />
      )}
      {headerContent}
      <ScrollView
        testID="sidebar-scroll"
        {...scrollProps}
        style={styles.fill}
        contentContainerStyle={styles.content}
      >
        <RevealBottomContext.Provider value={revealBottom}>{children}</RevealBottomContext.Provider>
      </ScrollView>
      {footer}
    </View>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center' },
  logo: { flexDirection: 'row', flexShrink: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1 },
});

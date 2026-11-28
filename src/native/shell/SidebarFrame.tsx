import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useInsets } from '../hooks/useInsets';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { useSidebar } from './SidebarContext';

export interface SidebarBrand {
  /** Shown in the expanded panel and the drawer, usually a `BrandLogo`. */
  logo: ReactNode;
  /** Shown in the collapsed panel, usually the icon alone. */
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

  return (
    <View style={[styles.fill, { paddingBottom: insets.bottom }]}>
      {logo || isDrawer ? (
        <View
          style={[
            styles.header,
            {
              height: theme.sizes.headerHeight + insets.top,
              paddingTop: insets.top,
              paddingHorizontal: expanded ? theme.spacing(2) : 0,
              gap: theme.spacing(1),
              borderBottomColor: theme.colors.divider,
              justifyContent: expanded ? 'space-between' : 'center',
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
          {isDrawer && <IconButton icon="close" label={labels.closeMenu} onPress={closeDrawer} />}
        </View>
      ) : (
        <View style={{ height: insets.top }} />
      )}
      {headerContent}
      <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
      {footer}
    </View>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  logo: { flexDirection: 'row', flexShrink: 1, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1 },
});

import { type ComponentRef, forwardRef, type ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePageHeaderState } from '../../core/pageHeader/PageHeaderContext';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { Row } from '../layout';
import { AppText } from '../primitives/AppText';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { useCurrentBackAction } from './BackAction';
import { BreadcrumbTitle } from './BreadcrumbTitle';
import { getCompactControlProps } from './compactControl';
import { BackIcon, CollapseSidebarIcon, ExpandSidebarIcon, MenuIcon } from './shellIcons';
import { ThemeToggleButton } from './ThemeToggleButton';
import { useSideInsets } from './useSideInsets';

export interface AppHeaderProps extends Omit<ViewProps, 'children'> {
  /** Shows the menu button below 900 points. */
  onMenuPress?: () => void;
  /** Shows the collapse toggle from 900 points up. */
  onToggleSidebar?: () => void;
  sidebarExpanded?: boolean;
  /** Shows a back button. Overrides what a screen registered with `useBackAction`. */
  onBack?: () => void;
  /** Accessible name of the back button. */
  backLabel?: string;
  /** The title is hidden below 900 points unless this is set. */
  showTitleOnMobile?: boolean;
  /** Slot before the theme toggle, e.g. a notification bell. */
  end?: ReactNode;
  showThemeToggle?: boolean;
}

/**
 * The 54 point top bar, plus the top safe-area inset. Title, actions and center content come from
 * the page header hooks.
 *
 * @example
 * <AppHeader onMenuPress={openDrawer} end={<NotificationBell />} />
 */
export const AppHeader = forwardRef<ComponentRef<typeof View>, AppHeaderProps>(
  (
    {
      onMenuPress,
      onToggleSidebar,
      sidebarExpanded = true,
      onBack,
      backLabel,
      showTitleOnMobile = false,
      end,
      showThemeToggle = true,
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
    const { title, breadcrumbs, navBarActions, navBarCenter } = usePageHeaderState();
    const registeredBack = useCurrentBackAction();
    const back = onBack ?? registeredBack;
    const compact = getCompactControlProps(theme, theme.sizes.compactControl);
    const showTitle = Boolean(title) && (!isSmallScreen || showTitleOnMobile);

    return (
      <View
        ref={ref}
        testID="app-header"
        {...props}
        style={[
          styles.bar,
          {
            height: theme.sizes.topBarHeight + insets.top,
            paddingTop: insets.top,
            // The side panel already covers the start inset on wide screens.
            paddingStart: theme.spacing(2) + (isSmallScreen ? sideInsets.start : 0),
            paddingEnd: theme.spacing(2) + sideInsets.end,
            gap: theme.spacing(isSmallScreen ? 1 : 0),
            backgroundColor: theme.colors.background.default,
            borderBottomColor: alpha(theme.colors.divider, 0.08),
          },
          style,
        ]}
      >
        {isSmallScreen
          ? onMenuPress && (
              <IconButton
                icon={MenuIcon}
                iconSize={24}
                color="action.active"
                label={labels.openMenu}
                onPress={onMenuPress}
                style={styles.control}
              />
            )
          : onToggleSidebar && (
              <IconButton
                icon={sidebarExpanded ? CollapseSidebarIcon : ExpandSidebarIcon}
                iconSize={20}
                color="action.active"
                mirrorInRtl
                label={sidebarExpanded ? labels.collapseSidebar : labels.expandSidebar}
                aria-expanded={sidebarExpanded}
                onPress={onToggleSidebar}
                hitSlop={compact.hitSlop}
                style={[compact.style, styles.control]}
              />
            )}
        {back && (
          <IconButton
            icon={BackIcon}
            iconSize={24}
            mirrorInRtl
            label={backLabel ?? labels.back}
            onPress={back}
            style={styles.control}
          />
        )}
        {showTitle && breadcrumbs.length > 0 && (
          <BreadcrumbTitle title={title} breadcrumbs={breadcrumbs} />
        )}
        {showTitle && breadcrumbs.length === 0 && (
          <AppText
            variant="h6"
            weight="bold"
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.title, { marginHorizontal: theme.spacing(isSmallScreen ? 0 : 1.5) }]}
          >
            {title}
          </AppText>
        )}
        {navBarActions}
        {isSmallScreen && navBarCenter ? (
          <View pointerEvents="box-none" style={[styles.center, { top: insets.top }]}>
            {navBarCenter}
          </View>
        ) : null}
        <Row spacing={2} alignItems="center" style={styles.end}>
          {!isSmallScreen && navBarCenter}
          <Row spacing={1} alignItems="center">
            {end}
            {showThemeToggle && <ThemeToggleButton />}
          </Row>
        </Row>
      </View>
    );
  }
);

AppHeader.displayName = 'AppHeader';

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  // Stays pressable when center content spans the bar.
  control: { flexShrink: 0, zIndex: 1 },
  title: { flexShrink: 1 },
  center: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  end: { marginStart: 'auto', zIndex: 1 },
});

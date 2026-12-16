import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import KeyboardDoubleArrowRightIcon from '@mui/icons-material/KeyboardDoubleArrowRight';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { usePageHeaderState } from '../../core/pageHeader/PageHeaderContext';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { Row, type RowProps } from '../layout/Row';
import { sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { BreadcrumbTitle } from './BreadcrumbTitle';
import { ThemeToggleButton } from './ThemeToggleButton';
import { getCompactButtonStyle, getTopBarStyle } from './topBarStyle';

export interface NavBarProps extends Omit<RowProps, 'children'> {
  onMobileOpen: () => void;
  sidebarExpanded: boolean;
  onToggleSidebar: () => void;
  /** Slot before the theme toggle, e.g. a notification bell. */
  end?: ReactNode;
  showThemeToggle?: boolean;
}

/**
 * The 54px top bar. Title, actions and center content come from the page header hooks.
 *
 * @example
 * <NavBar onMobileOpen={open} sidebarExpanded={expanded} onToggleSidebar={toggle} />
 */
export const NavBar = ({
  onMobileOpen,
  sidebarExpanded,
  onToggleSidebar,
  end,
  showThemeToggle = true,
  sx,
  ...props
}: NavBarProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const isSmallScreen = useIsSmallScreen();
  const { title, breadcrumbs, navBarActions, navBarCenter } = usePageHeaderState();

  // The chevrons point toward the reading start when they collapse the sidebar.
  const pointsLeft = sidebarExpanded !== (theme.direction === 'rtl');
  const SidebarToggleIcon = pointsLeft ? KeyboardDoubleArrowLeftIcon : KeyboardDoubleArrowRightIcon;

  if (isSmallScreen) {
    return (
      <Row component="header" {...props} sx={mergeSx(getTopBarStyle, sx)}>
        <Row spacing={1} alignItems="center" sx={{ position: 'relative', zIndex: 1 }}>
          <IconButton onClick={onMobileOpen} aria-label={labels.openMenu}>
            <MenuIcon />
          </IconButton>
          {navBarActions}
        </Row>
        {navBarCenter && (
          <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
            {navBarCenter}
          </Box>
        )}
        <Row spacing={1} alignItems="center" sx={{ marginInlineStart: 'auto' }}>
          {end}
          {showThemeToggle && <ThemeToggleButton />}
        </Row>
      </Row>
    );
  }

  return (
    <Row component="header" {...props} sx={mergeSx(getTopBarStyle, sx)}>
      <IconButton
        onClick={onToggleSidebar}
        size="small"
        aria-label={sidebarExpanded ? labels.collapseSidebar : labels.expandSidebar}
        aria-expanded={sidebarExpanded}
        sx={getCompactButtonStyle(sizes.compactControl)}
      >
        <SidebarToggleIcon fontSize="small" />
      </IconButton>
      {title && breadcrumbs.length > 0 && (
        <BreadcrumbTitle title={title} breadcrumbs={breadcrumbs} />
      )}
      {title && breadcrumbs.length === 0 && (
        <Typography
          variant="h6"
          component="h1"
          fontWeight={700}
          sx={{ mx: 1.5, whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          {title}
        </Typography>
      )}
      {navBarActions}
      <Row spacing={2} alignItems="center" sx={{ marginInlineStart: 'auto' }}>
        {navBarCenter}
        <Row spacing={1} alignItems="center">
          {end}
          {showThemeToggle && <ThemeToggleButton />}
        </Row>
      </Row>
    </Row>
  );
};

import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { useIsMobile } from '../../hooks/breakpoints';
import { Column } from '../../layout/Column';
import { Row } from '../../layout/Row';
import { duration, easing, media, sizes } from '../../theme/tokens';
import { getCompactButtonStyle } from '../topBarStyle';
import { useSidebar } from './SidebarContext';

export interface SidebarBrand {
  /** Shown in the expanded sidebar, usually a `BrandLogo`. */
  logo: ReactNode;
  /** Shown in the collapsed sidebar, usually the icon alone at 40px. */
  collapsedLogo?: ReactNode;
  /** Makes the logo a link. */
  homeRoute?: string;
}

export const SidebarHeader = ({ brand }: { brand?: SidebarBrand }) => {
  const labels = useLabels();
  const isMobile = useIsMobile();
  const { expanded, isDrawer, closeDrawer } = useSidebar();
  const logo = expanded ? brand?.logo : brand?.collapsedLogo;

  if (!logo && !isDrawer) {
    return null;
  }

  const logoStyle = {
    display: 'flex',
    minWidth: 0,
    color: 'inherit',
    textDecoration: 'none',
    transition: `transform ${duration.base}ms ${easing.standard}`,
    [media.canHover]: { '&:hover': { transform: 'scale(1.05)' } },
    [media.reducedMotion]: { transition: 'none' },
  };

  const brandLogo = brand?.homeRoute ? (
    <Box component={Link} to={brand.homeRoute} onClick={closeDrawer} sx={logoStyle}>
      {logo}
    </Box>
  ) : (
    <Box sx={{ display: 'flex', minWidth: 0 }}>{logo}</Box>
  );

  if (!expanded) {
    return (
      <Column alignItems="center" sx={{ p: 2 }}>
        {brandLogo}
      </Column>
    );
  }

  return (
    <Row
      alignItems="center"
      justifyContent="space-between"
      spacing={1}
      sx={{
        height: sizes.sidebarHeaderHeight,
        minHeight: sizes.sidebarHeaderHeight,
        px: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      {brandLogo}
      {isDrawer && isMobile && (
        <IconButton
          onClick={closeDrawer}
          size="small"
          aria-label={labels.closeMenu}
          sx={getCompactButtonStyle(sizes.compactControl)}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      )}
    </Row>
  );
};

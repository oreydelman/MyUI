import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { useLabels } from '../../../core/labels/MyUIProvider';
import { Row } from '../../layout/Row';
import { duration, easing, media, sizes } from '../../theme/tokens';
import { useSidebar } from './SidebarContext';

export interface SidebarBrand {
  /** Shown in the expanded sidebar, usually a `BrandLogo`. */
  logo: ReactNode;
  /** Shown in the collapsed sidebar, usually the icon alone. */
  collapsedLogo?: ReactNode;
  /** Makes the logo a link. */
  homeRoute?: string;
}

export const SidebarHeader = ({ brand }: { brand?: SidebarBrand }) => {
  const labels = useLabels();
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

  return (
    <Row
      alignItems="center"
      justifyContent={expanded ? 'space-between' : 'center'}
      spacing={1}
      sx={{
        height: sizes.headerHeight,
        minHeight: sizes.headerHeight,
        px: expanded ? 2 : 0,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      {brand?.homeRoute ? (
        <Box component={Link} to={brand.homeRoute} onClick={closeDrawer} sx={logoStyle}>
          {logo}
        </Box>
      ) : (
        <Box sx={{ display: 'flex', minWidth: 0 }}>{logo}</Box>
      )}
      {isDrawer && (
        <IconButton onClick={closeDrawer} size="small" aria-label={labels.closeMenu}>
          <CloseIcon fontSize="small" />
        </IconButton>
      )}
    </Row>
  );
};

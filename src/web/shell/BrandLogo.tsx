import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { Row, type RowProps } from '../layout/Row';

export interface BrandLogoProps extends Omit<RowProps, 'children'> {
  /** Image URL, or a node such as an SVG icon. */
  icon: string | ReactNode;
  /** The app name. */
  name: string;
  iconSize?: number;
  showWordmark?: boolean;
}

/**
 * App icon plus a gradient wordmark. Use `showWordmark={false}` for the collapsed sidebar.
 *
 * @example
 * <BrandLogo icon={iconUrl} name="Home" />
 */
export const BrandLogo = ({
  icon,
  name,
  iconSize = 32,
  showWordmark = true,
  ...props
}: BrandLogoProps) => (
  <Row alignItems="center" spacing={1} minWidth={0} {...props}>
    {typeof icon === 'string' ? (
      <Box
        component="img"
        src={icon}
        alt={showWordmark ? '' : name}
        sx={{ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 }}
      />
    ) : (
      <Box
        role={showWordmark ? undefined : 'img'}
        aria-label={showWordmark ? undefined : name}
        sx={{ display: 'flex', fontSize: iconSize, '& > svg': { fontSize: 'inherit' } }}
      >
        {icon}
      </Box>
    )}
    {showWordmark && (
      <Typography
        variant="h6"
        component="span"
        noWrap
        sx={theme => ({
          fontWeight: 700,
          letterSpacing: '-0.02em',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        })}
      >
        {name}
      </Typography>
    )}
  </Row>
);

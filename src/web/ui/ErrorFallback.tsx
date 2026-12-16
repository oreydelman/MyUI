import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Box, { type BoxProps } from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha, type Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Column } from '../layout/Column';
import { media, radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { PulseIcon } from './PulseIcon';
import { getGridBackdropStyle, getScreenStyle } from './screenStyles';

export type ErrorFallbackProps = Omit<BoxProps, 'children' | 'title'> & {
  /** Defaults to reloading the page. */
  onReload?: () => void;
  icon?: string | ReactNode;
  title?: string;
  description?: string;
  reloadLabel?: string;
};

const reloadPage = () => window.location.reload();

const getTitleStyle = (theme: Theme) => ({
  mt: 4,
  fontWeight: 700,
  fontSize: '2rem',
  letterSpacing: '-0.02em',
  textShadow: `0 0 24px ${alpha(theme.palette.primary.main, 0.35)}`,
});

const getReloadButtonStyle = (theme: Theme) => {
  const { dark, main } = theme.palette.primary;

  return {
    mt: 4,
    px: 4,
    borderRadius: radius.pill,
    color: theme.palette.getContrastText(dark),
    backgroundImage: `linear-gradient(135deg, ${dark} 0%, ${main} 100%)`,
    boxShadow: `0 8px 24px ${alpha(main, 0.4)}`,
    '&:hover': { boxShadow: `0 8px 24px ${alpha(main, 0.4)}` },
    [media.canHover]: {
      '&:hover': {
        filter: 'brightness(1.08)',
        boxShadow: `0 10px 32px ${alpha(main, 0.55)}`,
        transform: 'translateY(-2px)',
      },
    },
  };
};

/**
 * Full-screen page for a crash. `ErrorBoundary` shows it by default.
 *
 * @example
 * <ErrorFallback icon={appIconUrl} onReload={retry} />
 */
export const ErrorFallback = ({
  onReload = reloadPage,
  icon = <WarningAmberIcon />,
  title,
  description,
  reloadLabel,
  sx,
  ...props
}: ErrorFallbackProps) => {
  const labels = useLabels();

  return (
    <Box
      role="alert"
      {...props}
      sx={mergeSx(
        getScreenStyle(),
        theme => ({
          backgroundImage: `radial-gradient(circle at 50% 35%, ${alpha(theme.palette.primary.main, 0.16)} 0%, transparent 60%)`,
        }),
        sx
      )}
    >
      <Box aria-hidden sx={getGridBackdropStyle} />
      <Column alignItems="center" sx={{ position: 'relative', textAlign: 'center', px: 3 }}>
        <PulseIcon icon={icon} size={180} animateEntry />
        <Typography variant="h4" component="h1" sx={getTitleStyle}>
          {title ?? labels.errorTitle}
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          sx={{
            mt: 2,
            maxWidth: 440,
            fontSize: '1.0625rem',
            lineHeight: 1.7,
            whiteSpace: 'pre-line',
          }}
        >
          {description ?? labels.errorDescription}
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshRoundedIcon />}
          onClick={onReload}
          sx={getReloadButtonStyle}
        >
          {reloadLabel ?? labels.reload}
        </Button>
      </Column>
    </Box>
  );
};

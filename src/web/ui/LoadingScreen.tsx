import Box, { type BoxProps } from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { keyframes } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Column } from '../layout/Column';
import { media } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { PulseIcon } from './PulseIcon';
import { getGridBackdropStyle, getScreenStyle } from './screenStyles';

const CAPTION_OPACITY = 0.65;

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: ${CAPTION_OPACITY}; transform: translateY(0); }
`;

export type LoadingScreenProps = Omit<BoxProps, 'children'> & {
  /** The app icon. Without one a plain spinner is shown. */
  icon?: string | ReactNode;
  /** Defaults to the `loading` label. */
  caption?: string;
};

/**
 * Full-screen branded loader for app boot. Data regions use skeletons instead.
 *
 * @example
 * if (isBooting) return <LoadingScreen icon={appIconUrl} />;
 */
export const LoadingScreen = ({ icon, caption, sx, ...props }: LoadingScreenProps) => {
  const labels = useLabels();

  return (
    <Box role="status" {...props} sx={mergeSx(getScreenStyle(), sx)}>
      <Box aria-hidden sx={getGridBackdropStyle} />
      <Column alignItems="center" sx={{ position: 'relative' }}>
        {icon ? <PulseIcon icon={icon} animateEntry /> : <CircularProgress aria-hidden />}
        <Typography
          variant="body2"
          sx={{
            mt: 5,
            color: 'primary.light',
            opacity: CAPTION_OPACITY,
            animation: `${fadeUp} 0.5s ease-out 0.55s backwards`,
            [media.reducedMotion]: { animation: 'none' },
          }}
        >
          {caption ?? labels.loading}
        </Typography>
      </Column>
    </Box>
  );
};

import Box, { type BoxProps } from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import type { ReactNode } from 'react';

import { media } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

const sonarPulse = keyframes`
  0% { transform: scale(0.7); opacity: 0; }
  20% { opacity: 0.6; }
  100% { transform: scale(1.3); opacity: 0; }
`;

const iconSpring = keyframes`
  0% { transform: scale(0.55); opacity: 0; }
  55% { transform: scale(1.1); opacity: 1; }
  75% { transform: scale(0.94); }
  90% { transform: scale(1.03); }
  100% { transform: scale(1); opacity: 1; }
`;

const RING_DELAYS = [0, 0.6, 1.2];

export type PulseIconProps = Omit<BoxProps, 'children' | 'color'> & {
  /** Image URL, or a node such as an SVG icon. */
  icon: string | ReactNode;
  /** Accessible name of the image. Leave empty when text next to it says the same. */
  alt?: string;
  /** Ring diameter in px; the icon is 55% of it. */
  size?: number;
  /** Theme color path of the rings and of a node icon. */
  color?: string;
  /** Springs the icon in once. */
  animateEntry?: boolean;
};

/**
 * The brand moment: an icon inside three pulsing rings. Still under reduced motion.
 *
 * @example
 * <PulseIcon icon={appIconUrl} animateEntry />
 */
export const PulseIcon = ({
  icon,
  alt = '',
  size = 200,
  color = 'primary.main',
  animateEntry = false,
  sx,
  ...props
}: PulseIconProps) => {
  const iconSize = Math.round(size * 0.55);
  const iconStyle = {
    position: 'relative',
    zIndex: 2,
    width: iconSize,
    height: iconSize,
    objectFit: 'contain',
    ...(animateEntry && {
      animation: `${iconSpring} 0.9s cubic-bezier(0.22, 1, 0.36, 1) backwards`,
      [media.reducedMotion]: { animation: 'none' },
    }),
  };

  return (
    <Box
      {...props}
      sx={mergeSx(
        {
          position: 'relative',
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        },
        sx
      )}
    >
      {RING_DELAYS.map(delay => (
        <Box
          key={delay}
          aria-hidden
          sx={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: '50%',
            border: '1px solid',
            borderColor: color,
            opacity: 0,
            animation: `${sonarPulse} 2.4s ease-out ${delay}s infinite`,
            [media.reducedMotion]: { animation: 'none' },
          }}
        />
      ))}
      {typeof icon === 'string' ? (
        <Box component="img" src={icon} alt={alt} sx={iconStyle} />
      ) : (
        <Box
          role={alt ? 'img' : undefined}
          aria-label={alt || undefined}
          sx={{ ...iconStyle, color, fontSize: iconSize, '& > svg': { fontSize: 'inherit' } }}
        >
          {icon}
        </Box>
      )}
    </Box>
  );
};

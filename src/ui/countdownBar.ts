import { keyframes } from '@mui/material/styles';

import { media, sizes } from '../theme/tokens';

const deplete = keyframes`
  from { width: 100%; }
  to { width: 0%; }
`;

// Under reduced motion the bar is hidden but still runs: its end event is a timer.
export const getCountdownBarStyle = (duration: number) => ({
  height: 3,
  animation: `${deplete} ${duration}ms linear forwards`,
  [media.reducedMotion]: { opacity: 0 },
});

/** Keeps bottom snackbars above the mobile bottom navigation. */
export const ABOVE_BOTTOM_NAV = `calc(${sizes.bottomNavHeight + 8}px + env(safe-area-inset-bottom))`;

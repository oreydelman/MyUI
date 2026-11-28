import type { Theme } from '@mui/material/styles';

// The RTL style plugin does not mirror `scaleX`, so directional icons are flipped by hand.
export const flipIconForRtl = (theme: Theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none');

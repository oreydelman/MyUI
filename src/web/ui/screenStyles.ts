import { alpha, type Theme } from '@mui/material/styles';

export const getScreenStyle = () => ({
  position: 'fixed',
  inset: 0,
  zIndex: 'modal',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  bgcolor: 'background.default',
});

/** A faint 32px grid that fades out toward the edges. */
export const getGridBackdropStyle = (theme: Theme) => {
  const line = alpha(theme.palette.text.primary, 0.08);
  const mask = 'radial-gradient(ellipse 55% 55% at 50% 50%, black 10%, transparent 75%)';

  return {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
    backgroundSize: '32px 32px',
    maskImage: mask,
    WebkitMaskImage: mask,
  };
};

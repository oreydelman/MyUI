import { alpha, type Theme } from '@mui/material/styles';

/** Thin, translucent scrollbar on desktop; hidden below `md`. */
export const getScrollbarStyle = (theme: Theme) => {
  const thumb =
    theme.palette.mode === 'dark' ? theme.palette.common.white : theme.palette.common.black;

  return {
    '&::-webkit-scrollbar': { display: { xs: 'none', md: 'block' }, width: '8px' },
    '&::-webkit-scrollbar-track': { background: 'transparent' },
    '&::-webkit-scrollbar-thumb': {
      background: alpha(thumb, 0.15),
      borderRadius: '4px',
      '&:hover': { background: alpha(thumb, 0.25) },
    },
  };
};

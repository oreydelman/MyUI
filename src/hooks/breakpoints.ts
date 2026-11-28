import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

/**
 * True below `md` (900px): the mobile shell, bottom navigation and bottom sheets.
 *
 * @example
 * const isSmallScreen = useIsSmallScreen();
 */
export const useIsSmallScreen = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.down('md'));
};

/**
 * True below `sm` (600px): phone-only changes such as stacked rows or the mobile date picker.
 *
 * @example
 * const isMobile = useIsMobile();
 */
export const useIsMobile = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.down('sm'));
};

/**
 * True from `lg` (1200px): dense desktop layouts.
 *
 * @example
 * const isLargeScreen = useIsLargeScreen();
 */
export const useIsLargeScreen = () => {
  const theme = useTheme();

  return useMediaQuery(theme.breakpoints.up('lg'));
};

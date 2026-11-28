import { useWindowDimensions } from 'react-native';

import { breakpoints } from '../../core/theme/tokens';

/**
 * True below 900 points wide: bottom navigation, drawer and bottom sheets.
 *
 * @example
 * const isSmallScreen = useIsSmallScreen();
 */
export const useIsSmallScreen = () => useWindowDimensions().width < breakpoints.md;

/**
 * True below 600 points wide: phones.
 *
 * @example
 * const isMobile = useIsMobile();
 */
export const useIsMobile = () => useWindowDimensions().width < breakpoints.sm;

/**
 * True from 1200 points wide.
 *
 * @example
 * const isLargeScreen = useIsLargeScreen();
 */
export const useIsLargeScreen = () => useWindowDimensions().width >= breakpoints.lg;

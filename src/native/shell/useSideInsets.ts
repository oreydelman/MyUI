import { useInsets } from '../hooks/useInsets';
import { useTheme } from '../theme/AppThemeProvider';

/** The horizontal safe-area insets by reading direction. Insets themselves are physical. */
export const useSideInsets = () => {
  const { direction } = useTheme();
  const { left, right } = useInsets();

  return direction === 'rtl' ? { start: right, end: left } : { start: left, end: right };
};

import type { SvgIconComponent } from '@mui/icons-material';
import CategoryIcon from '@mui/icons-material/Category';
import Box, { type BoxProps } from '@mui/material/Box';
import { alpha, useTheme } from '@mui/material/styles';
import { forwardRef } from 'react';

import { radius } from '../theme/tokens';
import { resolveThemeColor, type ThemeColor } from '../utils/color';
import { mergeSx } from '../utils/sx';

const FRAME_SIZES = {
  small: { frame: 28, icon: 16, radius: radius.control },
  medium: { frame: 40, icon: 20, radius: radius.row },
} as const;

export type IconFrameProps = Omit<BoxProps, 'color' | 'children'> & {
  icon?: SvgIconComponent;
  /** Theme color, or a CSS color from app data. Defaults to a neutral tint. */
  color?: ThemeColor;
  size?: keyof typeof FRAME_SIZES;
};

/**
 * A tinted square holding one icon, used to identify rows and cards.
 *
 * @example
 * <IconFrame icon={PetsIcon} color="success" />
 */
export const IconFrame = forwardRef<HTMLDivElement, IconFrameProps>(
  ({ icon: Icon = CategoryIcon, color = 'text.secondary', size = 'medium', sx, ...props }, ref) => {
    const theme = useTheme();
    const resolved = resolveThemeColor(theme, color);
    const dimensions = FRAME_SIZES[size];

    return (
      <Box
        ref={ref}
        {...props}
        sx={mergeSx(
          {
            width: dimensions.frame,
            height: dimensions.frame,
            borderRadius: dimensions.radius,
            backgroundColor: alpha(resolved, 0.125),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          },
          sx
        )}
      >
        <Icon sx={{ color: resolved, fontSize: dimensions.icon }} />
      </Box>
    );
  }
);

IconFrame.displayName = 'IconFrame';

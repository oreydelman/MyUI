import type { SvgIconComponent } from '@mui/icons-material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import MuiAvatar, { type AvatarProps as MuiAvatarProps } from '@mui/material/Avatar';
import { alpha, useTheme } from '@mui/material/styles';
import { forwardRef } from 'react';

import { initialsOf } from '../../core/initials';
import { resolveThemeColor, type ThemeColor } from '../utils/color';
import { mergeSx } from '../utils/sx';

const AVATAR_SIZES = {
  small: { box: 24, icon: 14, font: '0.7rem' },
  medium: { box: 36, icon: 20, font: '0.875rem' },
  large: { box: 56, icon: 28, font: '1.25rem' },
} as const;

export type AvatarProps = Omit<MuiAvatarProps, 'src' | 'children' | 'color'> & {
  /** Photo address. A missing or broken photo falls back to initials, then to the icon. */
  src?: string | null;
  /** Whose avatar: the image's alt text and the source of the initials. */
  name?: string;
  /** Shown when there is neither a photo nor a name. */
  icon?: SvgIconComponent;
  /** Tint of the initials circle. */
  color?: ThemeColor;
  size?: keyof typeof AVATAR_SIZES;
  /** A ring in the primary color, for the signed-in user. */
  isHighlighted?: boolean;
};

/**
 * A round photo of a person, with initials or an icon when there is no photo.
 *
 * @example
 * <Avatar src={user.photoURL} name="Dana Levi" size="large" />
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      name,
      icon: FallbackIcon = PersonOutlineIcon,
      color = 'primary',
      size = 'medium',
      isHighlighted = false,
      sx,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const resolved = resolveThemeColor(theme, color);
    const dimensions = AVATAR_SIZES[size];
    const initials = initialsOf(name);

    return (
      // MUI falls back to the children when the photo fails to load.
      <MuiAvatar
        ref={ref}
        src={src ?? undefined}
        alt={name}
        {...props}
        sx={mergeSx(
          {
            width: dimensions.box,
            height: dimensions.box,
            fontSize: dimensions.font,
            fontWeight: 700,
            color: resolved,
            bgcolor: alpha(resolved, 0.15),
            border: isHighlighted ? `2px solid ${theme.palette.primary.main}` : 'none',
          },
          sx
        )}
      >
        {initials || <FallbackIcon sx={{ fontSize: dimensions.icon }} />}
      </MuiAvatar>
    );
  }
);

Avatar.displayName = 'Avatar';

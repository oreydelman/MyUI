import { type ComponentRef, forwardRef, useEffect, useState } from 'react';
import { Image, View, type ViewProps } from 'react-native';

import { initialsOf } from '../../core/initials';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';

const AVATAR_SIZES = {
  small: { box: 24, icon: 14, text: 'caption' },
  medium: { box: 36, icon: 20, text: 'body2' },
  large: { box: 56, icon: 28, text: 'h6' },
} as const;

export interface AvatarProps extends Omit<ViewProps, 'children'> {
  /** Photo address. A missing or broken photo falls back to initials, then to the icon. */
  uri?: string | null;
  /** Whose avatar: read out to screen readers and used for the initials. */
  name?: string;
  /** Shown when there is neither a photo nor a name. */
  icon?: IconSource;
  /** Tint of the initials circle. */
  color?: ThemeColor;
  size?: keyof typeof AVATAR_SIZES;
  /** A ring in the primary color, for the signed-in user. */
  isHighlighted?: boolean;
}

/**
 * A round photo of a person, with initials or an icon when there is no photo.
 *
 * @example
 * <Avatar uri={user.photoURL} name="Dana Levi" size="large" />
 */
export const Avatar = forwardRef<ComponentRef<typeof View>, AvatarProps>(
  (
    {
      uri,
      name,
      icon = 'person-outline',
      color = 'primary',
      size = 'medium',
      isHighlighted = false,
      style,
      ...props
    },
    ref
  ) => {
    const theme = useTheme();
    const [failed, setFailed] = useState(false);
    // A new address gets a fresh try.
    useEffect(() => setFailed(false), [uri]);
    const dimensions = AVATAR_SIZES[size];
    const resolved = resolveThemeColor(theme, color);
    const initials = initialsOf(name);
    const showPhoto = Boolean(uri) && !failed;

    return (
      <View
        ref={ref}
        accessibilityRole="image"
        accessibilityLabel={name}
        {...props}
        style={[
          {
            width: dimensions.box,
            height: dimensions.box,
            borderRadius: theme.radius.pill,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            backgroundColor: showPhoto ? theme.colors.action.hover : alpha(resolved, 0.15),
            borderWidth: isHighlighted ? 2 : 0,
            borderColor: theme.colors.primary.main,
          },
          style,
        ]}
      >
        {showPhoto ? (
          <Image
            source={{ uri: uri ?? undefined }}
            onError={() => setFailed(true)}
            style={{ width: '100%', height: '100%' }}
            accessibilityIgnoresInvertColors
          />
        ) : initials ? (
          <AppText variant={dimensions.text} weight="bold" style={{ color: resolved }}>
            {initials}
          </AppText>
        ) : (
          <Icon icon={icon} size={dimensions.icon} color={color} />
        )}
      </View>
    );
  }
);

Avatar.displayName = 'Avatar';

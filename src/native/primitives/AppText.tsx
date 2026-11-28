import { type ComponentRef, forwardRef } from 'react';
import { Text, type TextProps } from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';
import {
  type FontWeightName,
  resolveThemeColor,
  type ThemeColor,
  type TypographyVariant,
} from '../theme/createNativeTheme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: ThemeColor;
  weight?: FontWeightName;
  align?: 'auto' | 'center' | 'left' | 'right';
}

/**
 * All text goes through this, so it picks up the theme's size, weight, font and color.
 *
 * @example
 * <AppText variant="body2" color="text.secondary">Updated today</AppText>
 */
export const AppText = forwardRef<ComponentRef<typeof Text>, AppTextProps>(
  ({ variant = 'body1', color = 'text.primary', weight, align, style, ...props }, ref) => {
    const theme = useTheme();

    return (
      <Text
        ref={ref}
        {...props}
        style={[
          theme.typography[variant],
          weight && theme.font(weight),
          {
            color: resolveThemeColor(theme, color),
            textAlign: align,
            writingDirection: theme.direction,
          },
          style,
        ]}
      />
    );
  }
);

AppText.displayName = 'AppText';

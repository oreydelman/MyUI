import { type ComponentRef, forwardRef } from 'react';
import { View, type ViewProps } from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';

export interface CardProps extends ViewProps {
  /** Padding in spacing steps. */
  padding?: number;
}

/**
 * The standard surface: radius 16, hairline border, soft shadow.
 *
 * @example
 * <Card><AppText variant="h6">Today</AppText></Card>
 */
export const Card = forwardRef<ComponentRef<typeof View>, CardProps>(
  ({ padding = 2, style, ...props }, ref) => {
    const theme = useTheme();

    return (
      <View
        ref={ref}
        {...props}
        style={[
          {
            padding: theme.spacing(padding),
            borderRadius: theme.radius.card,
            borderWidth: 1,
            borderColor: theme.colors.divider,
            backgroundColor: theme.colors.background.paper,
            boxShadow: theme.shadows[1],
          },
          style,
        ]}
      />
    );
  }
);

Card.displayName = 'Card';

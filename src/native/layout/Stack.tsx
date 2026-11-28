import { type ComponentRef, forwardRef } from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';

export interface StackProps extends ViewProps {
  /** Gap between children, in spacing steps (1 = 8 points). */
  spacing?: number;
  alignItems?: ViewStyle['alignItems'];
  justifyContent?: ViewStyle['justifyContent'];
  flex?: number;
  wrap?: boolean;
}

export const Stack = forwardRef<
  ComponentRef<typeof View>,
  StackProps & { direction: 'row' | 'column' }
>(({ direction, spacing = 0, alignItems, justifyContent, flex, wrap, style, ...props }, ref) => {
  const theme = useTheme();

  return (
    <View
      ref={ref}
      {...props}
      style={[
        {
          flexDirection: direction,
          gap: theme.spacing(spacing),
          alignItems,
          justifyContent,
          flex,
          flexWrap: wrap ? 'wrap' : undefined,
        },
        style,
      ]}
    />
  );
});

Stack.displayName = 'Stack';

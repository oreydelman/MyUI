import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '../theme/AppThemeProvider';

/**
 * A hairline between rows or sections.
 *
 * @example
 * <Divider />
 */
export const Divider = ({ style, ...props }: ViewProps) => {
  const theme = useTheme();

  return (
    <View
      {...props}
      style={[
        { height: StyleSheet.hairlineWidth, alignSelf: 'stretch' },
        { backgroundColor: theme.colors.divider },
        style,
      ]}
    />
  );
};

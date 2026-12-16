import { ActivityIndicator, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { PulseIcon, type PulseIconSource } from './PulseIcon';
import { screenStyles } from './screenStyles';

export interface LoadingScreenProps extends Omit<ViewProps, 'children'> {
  /** The app icon. Without one a plain spinner is shown. */
  icon?: PulseIconSource;
  /** Defaults to the `loading` label. */
  caption?: string;
}

/**
 * Full-screen branded loader for app boot. Data regions use skeletons instead.
 *
 * @example
 * if (isBooting) return <LoadingScreen icon={require('../assets/icon.png')} />;
 */
export const LoadingScreen = ({ icon, caption, style, ...props }: LoadingScreenProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const text = caption ?? labels.loading;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={text}
      accessibilityState={{ busy: true }}
      {...props}
      style={[
        screenStyles.screen,
        { backgroundColor: theme.colors.background.default, gap: theme.spacing(5) },
        style,
      ]}
    >
      {icon ? (
        <PulseIcon icon={icon} animateEntry />
      ) : (
        <ActivityIndicator size="large" color={theme.colors.primary.main} />
      )}
      <AppText variant="body2" color="primary.light" align="center" style={{ opacity: 0.65 }}>
        {text}
      </AppText>
    </View>
  );
};

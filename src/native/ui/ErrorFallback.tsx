import { View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { PulseIcon, type PulseIconSource } from './PulseIcon';
import { screenStyles } from './screenStyles';

export interface ErrorFallbackProps extends Omit<ViewProps, 'children'> {
  /** Shows the reload button. An app has no page to reload, so say what retrying does. */
  onReload?: () => void;
  icon?: PulseIconSource;
  title?: string;
  description?: string;
  reloadLabel?: string;
}

const drawWarning = ({ color, size }: { color: string; size: number }) => (
  <Icon icon="warning-outline" color={color} size={size} />
);

/**
 * Full-screen page for a crash. `ErrorBoundary` shows it by default.
 *
 * @example
 * <ErrorFallback icon={require('../assets/icon.png')} onReload={retry} />
 */
export const ErrorFallback = ({
  onReload,
  icon = drawWarning,
  title,
  description,
  reloadLabel,
  style,
  ...props
}: ErrorFallbackProps) => {
  const theme = useTheme();
  const labels = useLabels();

  return (
    <View
      {...props}
      style={[
        screenStyles.screen,
        { backgroundColor: theme.colors.background.default, paddingHorizontal: theme.spacing(3) },
        style,
      ]}
    >
      <PulseIcon icon={icon} size={180} animateEntry />
      <AppText
        variant="h4"
        weight="bold"
        align="center"
        accessibilityRole="header"
        style={{
          marginTop: theme.spacing(4),
          fontSize: 32,
          letterSpacing: -0.64,
          textShadowColor: alpha(theme.colors.primary.main, 0.35),
          textShadowRadius: 24,
        }}
      >
        {title ?? labels.errorTitle}
      </AppText>
      <AppText
        color="text.secondary"
        align="center"
        accessibilityRole="alert"
        style={{ marginTop: theme.spacing(2), maxWidth: 440, fontSize: 17, lineHeight: 29 }}
      >
        {description ?? labels.errorDescription}
      </AppText>
      {onReload && (
        <Button
          icon="refresh"
          label={reloadLabel ?? labels.reload}
          onPress={onReload}
          style={{
            marginTop: theme.spacing(4),
            paddingHorizontal: theme.spacing(4),
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.primary.dark,
            boxShadow: `0 8px 24px ${alpha(theme.colors.primary.main, 0.4)}`,
          }}
        />
      )}
    </View>
  );
};

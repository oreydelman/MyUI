import { StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

export interface ErrorStateProps extends Omit<ViewProps, 'children'> {
  /** Defaults to the `loadError` label. */
  message?: string;
  /** Shows the retry button, usually the query's `refetch`. */
  onRetry?: () => void;
  retryLabel?: string;
  icon?: IconSource;
}

/**
 * What a data region shows when loading failed.
 *
 * @example
 * <ErrorState message="Couldn't load tasks" onRetry={refetch} />
 */
export const ErrorState = ({
  message,
  onRetry,
  retryLabel,
  icon = 'alert-circle-outline',
  style,
  ...props
}: ErrorStateProps) => {
  const theme = useTheme();
  const labels = useLabels();

  return (
    <View
      {...props}
      style={[styles.root, { gap: theme.spacing(1.5), paddingVertical: theme.spacing(2) }, style]}
    >
      <Icon icon={icon} size={40} color="error" />
      {/* The role sits on the text: grouping the whole view would hide the retry button. */}
      <AppText variant="body2" color="error" align="center" accessibilityRole="alert">
        {message ?? labels.loadError}
      </AppText>
      {onRetry && (
        <Button
          variant="outlined"
          color="error"
          label={retryLabel ?? labels.retry}
          onPress={onRetry}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
});

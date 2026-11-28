import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile, useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { AppText } from '../primitives/AppText';
import { Icon, type IoniconName } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { CountdownBar } from './CountdownBar';

export interface SnackbarApi {
  alertSuccess: (message: string) => void;
  alertError: (message: string) => void;
  alertWarning: (message: string) => void;
  alertInfo: (message: string) => void;
}

type Severity = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  message: string;
  severity: Severity;
  key: number;
}

const ICONS: Record<Severity, IoniconName> = {
  success: 'checkmark-circle-outline',
  error: 'alert-circle-outline',
  warning: 'warning-outline',
  info: 'information-circle-outline',
};

const SnackbarContext = createContext<SnackbarApi | null>(null);

export interface SnackbarProviderProps {
  children: ReactNode;
  /** In ms. */
  autoHideDuration?: number;
}

const ToastView = ({
  toast,
  duration,
  onClose,
}: {
  toast: Toast;
  duration: number;
  onClose: () => void;
}) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const isMobile = useIsMobile();
  const isSmallScreen = useIsSmallScreen();
  const color = theme.colors[toast.severity].main;
  const gap = theme.spacing(1);
  // From phone width up to 900 points the bottom navigation is on screen.
  const clearance = isSmallScreen ? theme.sizes.bottomNavHeight + gap : theme.spacing(3);

  return (
    <View
      testID="snackbar-position"
      style={[
        styles.position,
        { paddingHorizontal: theme.spacing(2) },
        isMobile
          ? { top: insets.top + gap, alignItems: 'stretch' }
          : { bottom: insets.bottom + clearance, alignItems: 'flex-end' },
      ]}
    >
      {/* An opaque base under the tint keeps the toast readable over busy content. */}
      <View
        style={[
          styles.clip,
          !isMobile && styles.wide,
          {
            borderRadius: theme.radius.control,
            backgroundColor: theme.colors.background.paper,
            boxShadow: theme.shadows[3],
          },
        ]}
      >
        <View
          style={[
            styles.clip,
            styles.tint,
            {
              borderRadius: theme.radius.control,
              borderColor: alpha(color, 0.25),
              backgroundColor: alpha(color, 0.12),
            },
          ]}
        >
          <View style={[styles.row, { gap, padding: gap / 2, paddingStart: theme.spacing(2) }]}>
            <Icon icon={ICONS[toast.severity]} size={22} color={color} />
            <AppText variant="body2" color={color} accessibilityRole="alert" style={styles.message}>
              {toast.message}
            </AppText>
            <IconButton icon="close" label={labels.close} color={color} onPress={onClose} />
          </View>
          <CountdownBar key={toast.key} duration={duration} color={color} />
        </View>
      </View>
    </View>
  );
};

/**
 * Shows one toast at a time, tinted by severity, with a countdown bar. Place it inside the theme
 * provider, around the whole app: the toast is positioned against its parent. A native modal draws
 * above it.
 *
 * @example
 * <SnackbarProvider><App /></SnackbarProvider>
 */
export const SnackbarProvider = ({ children, autoHideDuration = 4000 }: SnackbarProviderProps) => {
  const [toast, setToast] = useState<Toast | null>(null);

  // Created once, so effects can safely depend on the alert functions.
  const [api] = useState<SnackbarApi>(() => {
    let count = 0;
    const show = (message: string, severity: Severity) => {
      count += 1;
      setToast({ message, severity, key: count });
      AccessibilityInfo.announceForAccessibility(message);
    };

    return {
      alertSuccess: message => show(message, 'success'),
      alertError: message => show(message, 'error'),
      alertWarning: message => show(message, 'warning'),
      alertInfo: message => show(message, 'info'),
    };
  });

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = setTimeout(() => setToast(null), autoHideDuration);

    return () => clearTimeout(timer);
  }, [toast, autoHideDuration]);

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      {toast && (
        <ToastView toast={toast} duration={autoHideDuration} onClose={() => setToast(null)} />
      )}
    </SnackbarContext.Provider>
  );
};

/**
 * Reports the result of an action.
 *
 * @example
 * const { alertSuccess, alertError } = useSnackbar();
 */
export const useSnackbar = (): SnackbarApi => {
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }

  return context;
};

const styles = StyleSheet.create({
  position: { position: 'absolute', start: 0, end: 0, zIndex: 1000, pointerEvents: 'box-none' },
  clip: { overflow: 'hidden' },
  wide: { minWidth: 300, maxWidth: 480 },
  tint: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  message: { flexGrow: 1, flexShrink: 1 },
});

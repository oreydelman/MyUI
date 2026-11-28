import Alert, { type AlertColor } from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import { alpha, useTheme } from '@mui/material/styles';
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile } from '../hooks/breakpoints';
import { ABOVE_BOTTOM_NAV, getCountdownBarStyle } from './countdownBar';

export interface SnackbarApi {
  alertSuccess: (message: string) => void;
  alertError: (message: string) => void;
  alertWarning: (message: string) => void;
  alertInfo: (message: string) => void;
}

const SnackbarContext = createContext<SnackbarApi | null>(null);

export interface SnackbarProviderProps {
  children: ReactNode;
  /** In ms. */
  autoHideDuration?: number;
}

/**
 * Shows one toast at a time, tinted by severity, with a countdown bar.
 *
 * @example
 * <SnackbarProvider><App /></SnackbarProvider>
 */
export const SnackbarProvider = ({ children, autoHideDuration = 4000 }: SnackbarProviderProps) => {
  const [toast, setToast] = useState<{ message: string; severity: AlertColor; key: number }>({
    message: '',
    severity: 'info',
    key: 0,
  });
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useIsMobile();
  const theme = useTheme();
  const labels = useLabels();
  const color = theme.palette[toast.severity].main;

  // Stable, so effects can safely depend on the alert functions.
  const api = useMemo<SnackbarApi>(() => {
    const show = (message: string, severity: AlertColor) => {
      setToast(previous => ({ message, severity, key: previous.key + 1 }));
      setIsOpen(true);
    };

    return {
      alertSuccess: message => show(message, 'success'),
      alertError: message => show(message, 'error'),
      alertWarning: message => show(message, 'warning'),
      alertInfo: message => show(message, 'info'),
    };
  }, []);

  const close = () => setIsOpen(false);

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      <Snackbar
        key={toast.key}
        open={isOpen}
        autoHideDuration={autoHideDuration}
        // A click elsewhere must not dismiss a message before it can be read.
        onClose={(_, reason) => reason !== 'clickaway' && close()}
        anchorOrigin={{ vertical: isMobile ? 'top' : 'bottom', horizontal: 'right' }}
        sx={{ [theme.breakpoints.between('sm', 'md')]: { bottom: ABOVE_BOTTOM_NAV } }}
      >
        <Alert
          onClose={close}
          closeText={labels.close}
          severity={toast.severity}
          sx={{
            width: '100%',
            alignItems: 'center',
            position: 'relative',
            overflow: 'hidden',
            // Opaque base under the tint keeps the toast readable over busy content.
            bgcolor: 'background.paper',
            backgroundImage: `linear-gradient(${alpha(color, 0.12)}, ${alpha(color, 0.12)})`,
            border: `1px solid ${alpha(color, 0.25)}`,
            color,
            '& .MuiAlert-icon': { color },
            '& .MuiAlert-action': { pt: 0, color },
          }}
        >
          {toast.message}
          <Box
            aria-hidden
            sx={[
              { position: 'absolute', bottom: 0, left: 0, bgcolor: color },
              getCountdownBarStyle(autoHideDuration),
            ]}
          />
        </Alert>
      </Snackbar>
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

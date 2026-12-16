import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Snackbar, { type SnackbarProps } from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Row } from '../layout/Row';
import { radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { ABOVE_BOTTOM_NAV, getCountdownBarStyle } from './countdownBar';

export interface UndoSnackbarProps extends Omit<
  SnackbarProps,
  'open' | 'message' | 'autoHideDuration' | 'onClose' | 'children'
> {
  open: boolean;
  message: string;
  onUndo: () => void;
  /** Called when the countdown ends: commit the action here. */
  onExpire: () => void;
  /** Identifies the pending action, so a new one restarts the countdown. */
  actionKey?: string | number;
  undoLabel?: string;
  /** In ms. */
  duration?: number;
}

/**
 * Offers to undo a cheap, frequent action instead of confirming it first. Drive it with
 * `useUndoableAction`.
 *
 * @example
 * <UndoSnackbar open={!!pending} actionKey={pending?.id} message="Item removed"
 *   onUndo={undo} onExpire={expire} />
 */
export const UndoSnackbar = ({
  open,
  message,
  onUndo,
  onExpire,
  actionKey,
  undoLabel,
  duration = 5000,
  sx,
  ...props
}: UndoSnackbarProps) => {
  const labels = useLabels();

  return (
    <Snackbar
      open={open}
      autoHideDuration={null}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      {...props}
      sx={mergeSx(theme => ({ [theme.breakpoints.down('md')]: { bottom: ABOVE_BOTTOM_NAV } }), sx)}
    >
      <Paper
        elevation={6}
        sx={{
          width: { xs: '100%', sm: 'auto' },
          minWidth: { sm: 300 },
          overflow: 'hidden',
          borderRadius: radius.control,
        }}
      >
        <Row
          role="status"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ px: 2, py: 1.5 }}
        >
          <Typography variant="body2" color="text.primary" sx={{ minWidth: 0 }}>
            {message}
          </Typography>
          <Button
            variant="text"
            size="small"
            onClick={onUndo}
            sx={{ fontWeight: 700, minWidth: 'auto', flexShrink: 0 }}
          >
            {undoLabel ?? labels.undo}
          </Button>
        </Row>
        {open && (
          <Box
            key={actionKey}
            data-testid="undo-countdown"
            onAnimationEnd={onExpire}
            sx={mergeSx({ bgcolor: 'primary.main' }, getCountdownBarStyle(duration))}
          />
        )}
      </Paper>
    </Snackbar>
  );
};

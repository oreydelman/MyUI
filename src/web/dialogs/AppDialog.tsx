import type { SvgIconComponent } from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Dialog, { type DialogProps } from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import Drawer from '@mui/material/Drawer';
import Fade from '@mui/material/Fade';
import IconButton from '@mui/material/IconButton';
import { alpha, type SxProps, type Theme, useTheme } from '@mui/material/styles';
import type { TransitionProps } from '@mui/material/transitions';
import Typography from '@mui/material/Typography';
import { forwardRef, type ReactElement, type ReactNode, type Ref, useId } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsSmallScreen } from '../hooks/breakpoints';
import { Row } from '../layout/Row';
import { radius } from '../theme/tokens';
import type { ThemeColor } from '../utils/color';
import { stopReactPropagation } from '../utils/events';
import { mergeSx } from '../utils/sx';
import { useSheetDrag } from './useSheetDrag';

export interface BaseDialogProps {
  isOpen: boolean;
  closeDialog: () => void;
}

export interface AppDialogProps
  extends BaseDialogProps, Omit<DialogProps, 'open' | 'onClose' | 'title'> {
  /** Shown in the dialog variant. The bottom sheet uses it as its accessible name only. */
  title: string;
  titleIcon?: SvgIconComponent;
  titleIconColor?: ThemeColor;
  children: ReactNode;
  /** Stay a centered dialog on mobile too. Use it for every confirmation. */
  forceDialog?: boolean;
  /** Styles of the bottom sheet's paper. `sx` styles the dialog. */
  sheetSx?: SxProps<Theme>;
}

const FadeTransition = forwardRef(
  (props: TransitionProps & { children: ReactElement }, ref: Ref<unknown>) => (
    <Fade ref={ref} {...props} />
  )
);

FadeTransition.displayName = 'FadeTransition';

const ACTIONS = '& .MuiDialogActions-root';
const FADE_MS = 250;

const SHEET_STYLE: SxProps<Theme> = {
  borderTopLeftRadius: radius.dialog,
  borderTopRightRadius: radius.dialog,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
  outline: 'none',
  pb: 'calc(24px + env(safe-area-inset-bottom))',
  px: 2,
  maxHeight: '92vh',
  overflowY: 'auto',
  // Reaching the end of the content must not start the browser's pull to refresh.
  overscrollBehavior: 'contain',
  [ACTIONS]: { width: '100%', pt: 1.5, pb: 0, px: 0 },
  [`${ACTIONS} > .MuiStack-root`]: { width: '100%', m: 0, px: 0, pb: 0 },
  [`${ACTIONS} .MuiButton-root`]: { flex: 1, minWidth: 0, py: 1.25 },
  // The primary action is twice as wide as the secondary one.
  [`${ACTIONS} .MuiButton-contained`]: { flex: 2 },
};

// The bar is thin, so the whole strip around it takes the drag. It reaches the sheet's edges.
const HANDLE_STYLE: SxProps<Theme> = {
  flexShrink: 0,
  mx: -2,
  pt: 1.5,
  pb: 2,
  cursor: 'grab',
  touchAction: 'pan-x',
  '&:active': { cursor: 'grabbing' },
};

/**
 * The app's dialog: centered from `md` up, a bottom sheet below it. The sheet follows a drag down
 * and closes with a flick. Render it only while open and order actions as cancel, then primary.
 *
 * @example
 * {isOpen && (
 *   <AppDialog isOpen closeDialog={close} title="Share list">
 *     <DialogContent>…</DialogContent>
 *   </AppDialog>
 * )}
 */
export const AppDialog = ({
  isOpen,
  closeDialog,
  title,
  titleIcon: Icon,
  titleIconColor = 'error.main',
  children,
  forceDialog = false,
  sheetSx,
  sx,
  slotProps,
  onClick,
  ...props
}: AppDialogProps) => {
  const isSmallScreen = useIsSmallScreen();
  const theme = useTheme();
  const labels = useLabels();
  const titleId = useId();

  const isSheet = isSmallScreen && !forceDialog;
  const { sheetRef, handleRef } = useSheetDrag(isOpen && isSheet, closeDialog);

  if (isSheet) {
    return (
      <Drawer
        anchor="bottom"
        open={isOpen}
        onClose={closeDialog}
        slotProps={{
          paper: {
            ref: sheetRef,
            role: 'dialog',
            'aria-modal': true,
            'aria-label': title,
            sx: mergeSx(SHEET_STYLE, sheetSx),
          },
        }}
        sx={{ zIndex: theme.zIndex.modal }}
        // Dialogs rendered inside clickable cards must not trigger them.
        onClick={stopReactPropagation}
      >
        <Box ref={handleRef} aria-hidden sx={HANDLE_STYLE}>
          <Box
            sx={{ width: 36, height: 4, mx: 'auto', bgcolor: 'divider', borderRadius: radius.pill }}
          />
        </Box>
        {children}
      </Drawer>
    );
  }

  return (
    <Dialog
      fullWidth
      maxWidth="xs"
      aria-labelledby={titleId}
      slots={{ transition: FadeTransition }}
      {...props}
      slotProps={{
        transition: { timeout: FADE_MS },
        backdrop: {
          sx: {
            backgroundColor: alpha(theme.palette.common.black, 0.5),
            backdropFilter: 'blur(1px)',
          },
        },
        ...slotProps,
      }}
      sx={mergeSx(
        {
          '& .MuiDialog-container, & .MuiDialog-paper': { outline: 'none' },
          '& .MuiDialog-paper': { borderRadius: radius.row, py: 1, px: 1 },
        },
        sx
      )}
      open={isOpen}
      onClose={closeDialog}
      onClick={event => {
        stopReactPropagation(event);
        onClick?.(event);
      }}
    >
      <DialogTitle id={titleId} component="h2" sx={{ p: 1, paddingInlineEnd: 6 }}>
        <Row spacing={1} alignItems="flex-end">
          {Icon && <Icon sx={{ fontSize: 28, color: titleIconColor }} />}
          <Typography variant="h6" component="span" fontWeight={600} fontSize="1.1rem">
            {title}
          </Typography>
        </Row>
      </DialogTitle>
      <IconButton
        onClick={closeDialog}
        aria-label={labels.close}
        sx={{ position: 'absolute', right: 8, top: 8, color: 'grey.500' }}
      >
        <CloseIcon />
      </IconButton>
      {children}
    </Dialog>
  );
};

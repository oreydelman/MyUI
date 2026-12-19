import DeleteIcon from '@mui/icons-material/Delete';
import Box, { type BoxProps } from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import {
  motion,
  type PanInfo,
  useAnimation,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import type { ReactNode } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { swipeDeleteColor, swipeDeleteTextColor } from '../../core/theme/tokens';
import { duration } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

const REVEAL_PX = 150;
const DELETE_THRESHOLD_PX = 200;

export type SwipeToDeleteProps = Omit<BoxProps, 'children'> & {
  children: ReactNode;
  onDelete: () => void;
  /** Defaults to the `swipeToDelete` label. */
  label?: string;
  disabled?: boolean;
};

/**
 * Drag a row toward the reading start to delete it. A touch shortcut: also offer a visible delete
 * action, and pair it with `UndoSnackbar`.
 *
 * @example
 * <SwipeToDelete onDelete={() => remove(id)}><ListRow title="Milk" /></SwipeToDelete>
 */
export const SwipeToDelete = ({
  children,
  onDelete,
  label,
  disabled = false,
  sx,
  ...props
}: SwipeToDeleteProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const shouldReduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const controls = useAnimation();
  // Drag values are applied in script, so the direction is mirrored by hand.
  const sign = theme.direction === 'rtl' ? 1 : -1;
  const opacity = useTransform(x, value => Math.min(Math.max((value * sign) / REVEAL_PX, 0), 1));

  const finishSwipe = async (_: unknown, info: PanInfo) => {
    const shouldDelete = info.offset.x * sign > DELETE_THRESHOLD_PX;

    await controls.start({
      x: 0,
      transition: { type: 'tween', duration: shouldReduceMotion ? 0 : duration.base / 1000 },
    });

    if (shouldDelete) {
      onDelete();
    }
  };

  return (
    <Box
      {...props}
      sx={mergeSx({ position: 'relative', overflow: 'hidden', width: '100%', flexShrink: 0 }, sx)}
    >
      <motion.div aria-hidden style={{ position: 'absolute', inset: 0, display: 'flex', opacity }}>
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            alignItems: 'center',
            justifyContent: 'flex-end',
            bgcolor: swipeDeleteColor,
            color: swipeDeleteTextColor,
          }}
        >
          <ButtonBase
            tabIndex={-1}
            onClick={onDelete}
            disabled={disabled}
            sx={{
              gap: 0.5,
              px: 2,
              py: 1.5,
              '&:hover': { backgroundColor: alpha(theme.palette.common.black, 0.1) },
            }}
          >
            <DeleteIcon />
            <Typography variant="caption" fontSize={11} fontWeight={500}>
              {label ?? labels.swipeToDelete}
            </Typography>
          </ButtonBase>
        </Box>
      </motion.div>
      <motion.div
        drag={disabled ? false : 'x'}
        dragConstraints={
          sign === 1 ? { left: 0, right: REVEAL_PX } : { left: -REVEAL_PX, right: 0 }
        }
        dragElastic={0}
        onDragEnd={finishSwipe}
        animate={controls}
        style={{ x, position: 'relative', zIndex: 1 }}
      >
        {children}
      </motion.div>
    </Box>
  );
};

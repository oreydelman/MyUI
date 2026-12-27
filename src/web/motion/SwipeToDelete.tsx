import DeleteIcon from '@mui/icons-material/Delete';
import Box, { type BoxProps } from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import {
  animate,
  motion,
  type PanInfo,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import {
  isSwipeArmed,
  shouldDeleteOnRelease,
  SWIPE_DELETE,
  SWIPE_RETURN_SPRING,
} from '../../core/motion/swipeDelete';
import { rowExit, swipeDeleteColor, swipeDeleteTextColor } from '../../core/theme/tokens';
import { duration, easing, media } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

const SETTLE = [0.2, 0.8, 0.2, 1] as const;
// How long the list has to drop a deleted row before the row takes its place again.
const RESTORE_DELAY = 400;

export type SwipeToDeleteProps = Omit<BoxProps, 'children'> & {
  children: ReactNode;
  onDelete: () => void;
  /** True when `onDelete` asks first, so the row returns to its place instead of leaving. */
  opensConfirmation?: boolean;
  /** Defaults to the `swipeToDelete` label. */
  label?: string;
  disabled?: boolean;
};

/**
 * Drag or flick a row toward the reading start to delete it. The row follows the finger, slides out
 * and closes its gap, then calls `onDelete`; if the row is still in the list after that, it returns.
 * A touch shortcut: also offer a visible delete action, and pair it with `UndoSnackbar`.
 *
 * @example
 * <SwipeToDelete onDelete={() => remove(id)}><ListRow title="Milk" /></SwipeToDelete>
 */
export const SwipeToDelete = ({
  children,
  onDelete,
  opensConfirmation = false,
  label,
  disabled = false,
  sx,
  ...props
}: SwipeToDeleteProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const shouldReduceMotion = useReducedMotion();
  const row = useRef<HTMLDivElement>(null);
  const hasDragged = useRef(false);
  const isLeaving = useRef(false);
  const restoreTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isArmed, setIsArmed] = useState(false);
  const x = useMotionValue(0);
  // Drag values are applied in script, so the direction is mirrored by hand.
  const sign = theme.direction === 'rtl' ? 1 : -1;
  const backdropOpacity = useTransform(x, value => (value * sign > 0 ? 1 : 0));
  // A hovered row is see-through, so the red would tint it.
  const rowBackground = useTransform(x, value =>
    value * sign > 0 ? theme.palette.background.paper : 'rgba(0, 0, 0, 0)'
  );

  useEffect(() => () => clearTimeout(restoreTimer.current), []);

  useMotionValueEvent(x, 'change', value =>
    setIsArmed(isSwipeArmed(value * sign, row.current?.offsetWidth ?? 0))
  );

  const toSeconds = (ms: number) => (shouldReduceMotion ? 0 : ms / 1000);

  const returnToPlace = (velocity = 0) =>
    animate(x, 0, {
      type: 'spring',
      duration: toSeconds(SWIPE_RETURN_SPRING.duration),
      bounce: SWIPE_RETURN_SPRING.bounce,
      velocity,
    });

  const leaveList = async (element: HTMLDivElement) => {
    isLeaving.current = true;
    await animate(x, sign * element.offsetWidth, {
      duration: toSeconds(rowExit.slideDuration),
      ease: SETTLE,
    });
    await animate(
      element,
      { height: [element.offsetHeight, 0] },
      { duration: toSeconds(rowExit.closeDuration), ease: SETTLE }
    );
    onDelete();
    restoreTimer.current = setTimeout(() => {
      isLeaving.current = false;
      element.style.height = '';
      x.set(0);
    }, RESTORE_DELAY);
  };

  const finishSwipe = (_: unknown, { offset, velocity }: PanInfo) => {
    const element = row.current;

    if (!element || isLeaving.current) {
      return;
    }

    const isDeleted = shouldDeleteOnRelease({
      travel: offset.x * sign,
      speed: (velocity.x * sign) / 1000,
      rowWidth: element.offsetWidth,
    });

    if (isDeleted && !opensConfirmation) {
      void leaveList(element);

      return;
    }

    returnToPlace(velocity.x);

    if (isDeleted) {
      onDelete();
    }
  };

  // A mouse drag ends in a click, which would open the row that was just dragged.
  const ignoreClickAfterDrag = (event: MouseEvent) => {
    if (hasDragged.current) {
      event.stopPropagation();
      event.preventDefault();
    }
  };

  return (
    <Box
      {...props}
      ref={row}
      sx={mergeSx({ position: 'relative', overflow: 'hidden', width: '100%', flexShrink: 0 }, sx)}
    >
      <motion.div
        aria-hidden
        style={{ position: 'absolute', inset: 0, display: 'flex', opacity: backdropOpacity }}
      >
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 0.5,
            px: 2,
            bgcolor: swipeDeleteColor,
            color: swipeDeleteTextColor,
          }}
        >
          <DeleteIcon
            sx={{
              transform: isArmed ? 'scale(1.3)' : 'none',
              transition: `transform ${duration.base}ms ${easing.settle}`,
              [media.reducedMotion]: { transition: 'none' },
            }}
          />
          <Typography variant="caption" fontSize={11} fontWeight={500}>
            {label ?? labels.swipeToDelete}
          </Typography>
        </Box>
      </motion.div>
      <motion.div
        drag={disabled ? false : 'x'}
        dragDirectionLock
        dragMomentum={false}
        dragConstraints={sign === 1 ? { left: 0 } : { right: 0 }}
        dragElastic={SWIPE_DELETE.resistance}
        onPointerDownCapture={() => {
          hasDragged.current = false;
        }}
        onDragStart={() => {
          hasDragged.current = true;
        }}
        onDragEnd={finishSwipe}
        onClickCapture={ignoreClickAfterDrag}
        style={{ x, position: 'relative', zIndex: 1, backgroundColor: rowBackground }}
      >
        {children}
      </motion.div>
    </Box>
  );
};

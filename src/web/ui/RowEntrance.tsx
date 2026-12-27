import Box, { type BoxProps } from '@mui/material/Box';
import { type ReactNode, useLayoutEffect, useRef } from 'react';

import { rowEntrance } from '../../core/theme/tokens';
import { easing } from '../theme/tokens';
import { animateElement } from '../utils/animate';
import { mergeSx } from '../utils/sx';

export type RowEntranceProps = Omit<BoxProps, 'children'> & {
  /** True for a row the user just added. Rows that load with the list should not animate. */
  isNew: boolean;
  children: ReactNode;
};

/**
 * Opens a space in a list for a row that was just added, with a tint that fades. Give the row a
 * stable `key`; it animates once, when it mounts.
 *
 * @example
 * <RowEntrance key={item.id} isNew={item.id === addedId}><ListRow title={item.name} /></RowEntrance>
 */
export const RowEntrance = ({ isNew, children, sx, ...props }: RowEntranceProps) => {
  const row = useRef<HTMLDivElement>(null);
  const tint = useRef<HTMLDivElement>(null);
  const wasNewOnMount = useRef(isNew);

  useLayoutEffect(() => {
    if (!wasNewOnMount.current || !row.current || !tint.current) {
      return;
    }

    const opening = animateElement(
      row.current,
      [{ height: '0px' }, { height: `${row.current.offsetHeight}px` }],
      { duration: rowEntrance.duration, easing: easing.settle }
    );
    const fading = animateElement(
      tint.current,
      [
        { opacity: rowEntrance.tintOpacity },
        { opacity: rowEntrance.tintOpacity, offset: 0.35 },
        { opacity: 0 },
      ],
      { duration: rowEntrance.tintDuration, easing: 'ease-out' }
    );

    return () => {
      opening?.cancel();
      fading?.cancel();
    };
  }, []);

  return (
    <Box
      {...props}
      ref={row}
      sx={mergeSx({ position: 'relative', overflow: 'hidden', flexShrink: 0 }, sx)}
    >
      {children}
      <Box
        ref={tint}
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          opacity: 0,
          bgcolor: 'primary.main',
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
};

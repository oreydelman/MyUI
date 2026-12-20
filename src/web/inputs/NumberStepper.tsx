import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRounded from '@mui/icons-material/KeyboardArrowUpRounded';
import ButtonBase from '@mui/material/ButtonBase';
import InputAdornment from '@mui/material/InputAdornment';
import type { SxProps, Theme } from '@mui/material/styles';
import { useEffect, useRef } from 'react';

import { usePressRepeat } from '../../core/hooks/usePressRepeat';
import { useLabels } from '../../core/labels/MyUIProvider';
import { Column } from '../layout/Column';

export interface NumberStepperProps {
  onStep: (direction: 1 | -1) => void;
  canIncrease: boolean;
  canDecrease: boolean;
}

const getStepButtonStyle = (): SxProps<Theme> => ({
  width: 24,
  height: 16,
  borderRadius: '6px',
  color: 'text.secondary',
  transition: 'background-color 120ms, color 120ms',
  '&:hover': { backgroundColor: 'action.hover', color: 'text.primary' },
  '&.Mui-disabled': { opacity: 0.35 },
});

/** The up and down arrows at the end of a number field, in place of the browser's own. */
export const NumberStepper = ({ onStep, canIncrease, canDecrease }: NumberStepperProps) => {
  const labels = useLabels();
  const { start, stop } = usePressRepeat();
  // Each repeat steps from the latest value, not the one the press started on.
  const latestStep = useRef(onStep);
  latestStep.current = onStep;

  useEffect(() => {
    if (!canIncrease || !canDecrease) {
      stop();
    }
  }, [canIncrease, canDecrease, stop]);

  const pressHandlers = (direction: 1 | -1) => ({
    onPointerDown: () => start(() => latestStep.current(direction)),
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
  });

  return (
    <InputAdornment position="end">
      <Column>
        {/* tabIndex -1: the keyboard already steps with the arrow keys, and focus stays in the field. */}
        <ButtonBase
          tabIndex={-1}
          aria-label={labels.increase}
          disabled={!canIncrease}
          onMouseDown={event => event.preventDefault()}
          {...pressHandlers(1)}
          sx={getStepButtonStyle()}
        >
          <KeyboardArrowUpRounded sx={{ fontSize: 18 }} />
        </ButtonBase>
        <ButtonBase
          tabIndex={-1}
          aria-label={labels.decrease}
          disabled={!canDecrease}
          onMouseDown={event => event.preventDefault()}
          {...pressHandlers(-1)}
          sx={getStepButtonStyle()}
        >
          <KeyboardArrowDownRounded sx={{ fontSize: 18 }} />
        </ButtonBase>
      </Column>
    </InputAdornment>
  );
};

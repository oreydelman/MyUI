import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';

import { Row, type RowProps } from '../layout/Row';
import { duration, easing, media, radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export interface SegmentedOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface SegmentedToggleProps<TValue extends string> extends Omit<
  RowProps,
  'onChange' | 'children'
> {
  options: SegmentedOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
}

const transition = ['background-color', 'color']
  .map(property => `${property} ${duration.fast}ms ${easing.standard}`)
  .join(', ');

/**
 * A view switch (range, sort, layout) with 2–4 short options. Not a form field.
 *
 * @example
 * <SegmentedToggle ariaLabel="Range" value={range} onChange={setRange}
 *   options={[{ value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
 */
export const SegmentedToggle = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  sx,
  ...props
}: SegmentedToggleProps<TValue>) => (
  <Row
    role="group"
    aria-label={ariaLabel}
    spacing={0.5}
    {...props}
    sx={mergeSx(
      {
        p: '4px',
        width: 'fit-content',
        borderRadius: radius.row,
        bgcolor: theme => alpha(theme.palette.text.secondary, 0.08),
      },
      sx
    )}
  >
    {options.map(option => {
      const isSelected = value === option.value;

      return (
        <ButtonBase
          key={option.value}
          aria-pressed={isSelected}
          onClick={() => onChange(option.value)}
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: radius.control,
            typography: 'body2',
            fontSize: '0.8125rem',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            color: isSelected ? 'primary.main' : 'text.secondary',
            bgcolor: theme =>
              isSelected ? alpha(theme.palette.primary.main, 0.16) : 'transparent',
            transition,
            [media.coarsePointer]: { minHeight: sizes.touchTarget },
            [media.reducedMotion]: { transition: 'none' },
          }}
        >
          {option.label}
        </ButtonBase>
      );
    })}
  </Row>
);

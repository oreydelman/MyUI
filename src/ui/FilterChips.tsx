import Chip from '@mui/material/Chip';

import { Row, type RowProps } from '../layout/Row';
import { media, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export interface FilterOption<TValue extends string> {
  value: TValue;
  label: string;
}

export interface FilterChipsProps<TValue extends string> extends Omit<
  RowProps,
  'onChange' | 'children'
> {
  options: FilterOption<TValue>[];
  value: TValue;
  onChange: (value: TValue) => void;
  ariaLabel?: string;
}

/**
 * A wrapping row of chips that filters a list by one status.
 *
 * @example
 * <FilterChips value={status} onChange={setStatus}
 *   options={[{ value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }]} />
 */
export const FilterChips = <TValue extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  sx,
  ...props
}: FilterChipsProps<TValue>) => (
  <Row
    role="group"
    aria-label={ariaLabel}
    {...props}
    sx={mergeSx({ flexWrap: 'wrap', gap: 1 }, sx)}
  >
    {options.map(option => {
      const isSelected = value === option.value;

      return (
        <Chip
          key={option.value}
          label={option.label}
          size="small"
          variant={isSelected ? 'filled' : 'outlined'}
          color={isSelected ? 'primary' : 'default'}
          aria-pressed={isSelected}
          onClick={() => onChange(option.value)}
          sx={{ [media.coarsePointer]: { height: sizes.touchTarget } }}
        />
      );
    })}
  </Row>
);

import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useBackLayer } from '../hooks/useBackLayer';
import { Row, type RowProps } from '../layout/Row';
import { media } from '../theme/tokens';
import { flipIconForRtl } from './flipIconForRtl';
import { MonthGridPanel } from './MonthGridPanel';

export interface MonthSelectorProps extends Omit<RowProps, 'onChange' | 'children'> {
  value: Dayjs;
  /** Receives the first day of the chosen month. */
  onChange: (month: Dayjs) => void;
  /** Defaults to five years back. */
  minDate?: Dayjs;
  /** Defaults to the end of the current year. */
  maxDate?: Dayjs;
  /** The text between the arrows. Defaults to `MMM YYYY` in the dayjs locale. */
  formatLabel?: (month: Dayjs) => string;
  formatMonthName?: (month: Dayjs) => string;
}

const formatMonthAndYear = (month: Dayjs) => month.format('MMM YYYY');
const formatShortMonth = (month: Dayjs) => month.format('MMM');

/**
 * Steps through months with arrows, or jumps to one from a grid.
 *
 * @example
 * <MonthSelector value={month} onChange={setMonth} />
 */
export const MonthSelector = ({
  value,
  onChange,
  minDate = dayjs().subtract(5, 'year').startOf('year'),
  maxDate = dayjs().endOf('year'),
  formatLabel = formatMonthAndYear,
  formatMonthName = formatShortMonth,
  ...props
}: MonthSelectorProps) => {
  const labels = useLabels();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const previous = value.subtract(1, 'month').startOf('month');
  const next = value.add(1, 'month').startOf('month');

  const closePanel = () => setAnchorEl(null);

  useBackLayer(Boolean(anchorEl), closePanel);

  return (
    <>
      <Row alignItems="center" justifyContent="space-between" minWidth={160} {...props}>
        <IconButton
          onClick={() => onChange(previous)}
          size="small"
          color="primary"
          disabled={previous.isBefore(minDate, 'month')}
          aria-label={labels.previousMonth}
        >
          <ArrowBackIosNewIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
        </IconButton>
        <ButtonBase
          onClick={event => setAnchorEl(event.currentTarget)}
          aria-haspopup="dialog"
          sx={{
            borderRadius: 1,
            px: 0.5,
            py: 0.25,
            // Keeps the label compact on touch screens; only the pressable area grows to about 40.
            [media.coarsePointer]: {
              '&::after': { content: '""', position: 'absolute', inset: '-6px 0' },
            },
          }}
        >
          <Typography variant="body1" fontWeight={600} noWrap>
            {formatLabel(value)}
          </Typography>
        </ButtonBase>
        <IconButton
          onClick={() => onChange(next)}
          size="small"
          color="primary"
          disabled={next.isAfter(maxDate, 'month')}
          aria-label={labels.nextMonth}
        >
          <ArrowForwardIosIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
        </IconButton>
      </Row>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={closePanel}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <MonthGridPanel
          value={value}
          minDate={minDate}
          maxDate={maxDate}
          formatMonthName={formatMonthName}
          onSelect={month => {
            onChange(month);
            closePanel();
          }}
        />
      </Popover>
    </>
  );
};

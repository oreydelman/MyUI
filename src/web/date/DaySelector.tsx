import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Row, type RowProps } from '../layout/Row';
import { radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { flipIconForRtl } from './flipIconForRtl';

export interface DaySelectorProps extends Omit<RowProps, 'onChange' | 'children'> {
  value: Dayjs;
  /** Receives the start of the chosen day. */
  onChange: (day: Dayjs) => void;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  format?: string;
}

/**
 * Steps through days with arrows, or jumps to one from a calendar. Needs a
 * `LocalizationProvider` with the dayjs adapter.
 *
 * @example
 * <DaySelector value={day} onChange={setDay} />
 */
export const DaySelector = ({
  value,
  onChange,
  minDate,
  maxDate,
  format = 'DD/MM/YYYY',
  sx,
  ...props
}: DaySelectorProps) => {
  const labels = useLabels();
  const [isOpen, setIsOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const previous = value.subtract(1, 'day').startOf('day');
  const next = value.add(1, 'day').startOf('day');

  return (
    <Row
      alignItems="center"
      spacing={0.5}
      {...props}
      sx={mergeSx(
        {
          width: 'fit-content',
          px: 0.5,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: radius.pill,
        },
        sx
      )}
    >
      <IconButton
        onClick={() => onChange(previous)}
        size="small"
        color="primary"
        disabled={minDate && previous.isBefore(minDate, 'day')}
        aria-label={labels.previousDay}
      >
        <ArrowBackIosNewIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
      </IconButton>
      <ButtonBase
        ref={setAnchorEl}
        onClick={() => setIsOpen(true)}
        aria-label={`${labels.openCalendar}: ${value.format(format)}`}
        sx={{
          gap: 1,
          px: 1,
          minHeight: sizes.touchTarget,
          borderRadius: radius.row,
          '&:hover': { backgroundColor: 'action.selected' },
        }}
      >
        <CalendarTodayIcon sx={{ fontSize: 14 }} />
        <Typography variant="body1" fontWeight={600} dir="ltr">
          {value.format(format)}
        </Typography>
      </ButtonBase>
      {isOpen && (
        <DatePicker
          open
          value={value}
          minDate={minDate}
          maxDate={maxDate}
          onChange={day => day && onChange(day.startOf('day'))}
          onClose={() => setIsOpen(false)}
          // Only the calendar is wanted: the picker's own field stays out of the layout.
          slotProps={{
            textField: { sx: { display: 'none' } },
            popper: { anchorEl },
          }}
        />
      )}
      <IconButton
        onClick={() => onChange(next)}
        size="small"
        color="primary"
        disabled={maxDate && next.isAfter(maxDate, 'day')}
        aria-label={labels.nextDay}
      >
        <ArrowForwardIosIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
      </IconButton>
    </Row>
  );
};

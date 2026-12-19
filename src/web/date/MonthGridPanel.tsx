import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Row } from '../layout/Row';
import { flipIconForRtl } from './flipIconForRtl';

interface MonthGridPanelProps {
  value: Dayjs;
  minDate: Dayjs;
  maxDate: Dayjs;
  formatMonthName: (month: Dayjs) => string;
  onSelect: (month: Dayjs) => void;
}

export const MonthGridPanel = ({
  value,
  minDate,
  maxDate,
  formatMonthName,
  onSelect,
}: MonthGridPanelProps) => {
  const labels = useLabels();
  const [year, setYear] = useState(value.year());

  return (
    <Box sx={{ width: 280, p: 1.5 }}>
      <Row alignItems="center" justifyContent="space-between" sx={{ px: 1, pb: 1 }}>
        <IconButton
          onClick={() => setYear(year - 1)}
          color="primary"
          size="small"
          disabled={year <= minDate.year()}
          aria-label={labels.previousYear}
        >
          <ArrowBackIosNewIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
        </IconButton>
        <Typography variant="body1" fontWeight={700}>
          {year}
        </Typography>
        <IconButton
          onClick={() => setYear(year + 1)}
          color="primary"
          size="small"
          disabled={year >= maxDate.year()}
          aria-label={labels.nextYear}
        >
          <ArrowForwardIosIcon fontSize="small" sx={{ transform: flipIconForRtl }} />
        </IconButton>
      </Row>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 1,
          borderTop: '1px solid',
          borderColor: 'divider',
          pt: 1.5,
        }}
      >
        {Array.from({ length: 12 }, (_, index) => {
          const month = value.year(year).month(index).startOf('month');
          const isSelected = value.isSame(month, 'month');

          return (
            <Button
              key={index}
              variant={isSelected ? 'outlined' : 'text'}
              aria-pressed={isSelected}
              disabled={month.isBefore(minDate, 'month') || month.isAfter(maxDate, 'month')}
              onClick={() => onSelect(month)}
              sx={{
                minWidth: 0,
                py: 1.25,
                fontWeight: 600,
                color: 'text.primary',
                ...(isSelected && { borderColor: 'primary.main' }),
              }}
            >
              {formatMonthName(month)}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
};

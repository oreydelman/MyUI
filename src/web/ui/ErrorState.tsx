import type { SvgIconComponent } from '@mui/icons-material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Column, type ColumnProps } from '../layout/Column';
import { mergeSx } from '../utils/sx';

export interface ErrorStateProps extends Omit<ColumnProps, 'children'> {
  /** Defaults to the `loadError` label. */
  message?: string;
  /** Shows the retry button, usually the query's `refetch`. */
  onRetry?: () => void;
  retryLabel?: string;
  icon?: SvgIconComponent;
}

/**
 * What a data region shows when loading failed.
 *
 * @example
 * <ErrorState message="Couldn't load tasks" onRetry={refetch} />
 */
export const ErrorState = ({
  message,
  onRetry,
  retryLabel,
  icon: Icon = ErrorOutlineIcon,
  sx,
  ...props
}: ErrorStateProps) => {
  const labels = useLabels();

  return (
    <Column
      role="alert"
      alignItems="center"
      justifyContent="center"
      spacing={1.5}
      {...props}
      sx={mergeSx({ flex: 1, py: 2 }, sx)}
    >
      <Icon sx={{ fontSize: 40, color: 'error.main', opacity: 0.8 }} />
      <Typography variant="body2" color="error" align="center">
        {message ?? labels.loadError}
      </Typography>
      {onRetry && (
        <Button variant="outlined" color="error" onClick={onRetry}>
          {retryLabel ?? labels.retry}
        </Button>
      )}
    </Column>
  );
};

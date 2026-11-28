import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { Column } from '../layout/Column';
import { Row, type RowProps } from '../layout/Row';
import { mergeSx } from '../utils/sx';

export interface SettingsRowProps extends RowProps {
  label: string;
  helper?: string;
  /** The control, at the end of the row. */
  children: ReactNode;
}

/**
 * One setting: label and helper text on one side, its control on the other.
 *
 * @example
 * <SettingsRow label="Language" helper="Used across the app"><LanguageMenu /></SettingsRow>
 */
export const SettingsRow = ({ label, helper, children, sx, ...props }: SettingsRowProps) => (
  <Row
    alignItems="center"
    justifyContent="space-between"
    spacing={2}
    {...props}
    sx={mergeSx({ py: 1.5 }, sx)}
  >
    <Column spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" fontWeight={600}>
        {label}
      </Typography>
      {helper && (
        <Typography variant="caption" color="text.secondary">
          {helper}
        </Typography>
      )}
    </Column>
    {children}
  </Row>
);

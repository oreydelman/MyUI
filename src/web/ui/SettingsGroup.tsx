import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { Column, type ColumnProps } from '../layout/Column';

export interface SettingsGroupProps extends Omit<ColumnProps, 'title'> {
  title?: string;
  children: ReactNode;
}

/**
 * A titled list of `SettingsRow`s separated by dividers.
 *
 * @example
 * <SettingsGroup title="Preferences"><SettingsRow … /><SettingsRow … /></SettingsGroup>
 */
export const SettingsGroup = ({ title, children, ...props }: SettingsGroupProps) => (
  <Column {...props}>
    {title && (
      <Typography variant="subtitle1" component="h3" fontWeight={700}>
        {title}
      </Typography>
    )}
    <Column divider={<Divider />}>{children}</Column>
  </Column>
);

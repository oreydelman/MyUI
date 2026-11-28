import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

import { Column, Row } from '../layout';
import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

export interface SettingsRowProps extends ViewProps {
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
export const SettingsRow = ({ label, helper, children, style, ...props }: SettingsRowProps) => {
  const theme = useTheme();

  return (
    <Row
      alignItems="center"
      justifyContent="space-between"
      spacing={2}
      {...props}
      style={[{ paddingVertical: theme.spacing(1.5) }, style]}
    >
      <Column flex={1} spacing={0.5}>
        <AppText variant="body2" weight="semibold">
          {label}
        </AppText>
        {helper !== undefined && (
          <AppText variant="caption" color="text.secondary">
            {helper}
          </AppText>
        )}
      </Column>
      {children}
    </Row>
  );
};

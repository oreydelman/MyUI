import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import type { ViewProps } from 'react-native';

import { Column } from '../layout';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';

export interface SettingsGroupProps extends ViewProps {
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
    {title !== undefined && (
      <AppText variant="subtitle1" weight="bold" accessibilityRole="header">
        {title}
      </AppText>
    )}
    {Children.toArray(children).map((child, index) => (
      <Fragment key={isValidElement(child) ? child.key : index}>
        {index > 0 && <Divider />}
        {child}
      </Fragment>
    ))}
  </Column>
);

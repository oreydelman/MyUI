import { type ComponentRef, forwardRef } from 'react';
import type { View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import type { IconSource } from '../primitives/Icon';
import { IconButton, type IconButtonProps } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';

export interface MenuTriggerButtonProps extends Omit<IconButtonProps, 'icon' | 'label'> {
  icon?: IconSource;
  /** Defaults to the `more` label. */
  label?: string;
}

/**
 * The "⋮" button of a card or row. It opens an `ActionMenu`.
 *
 * @example
 * <MenuTriggerButton onPress={openMenu} />
 */
export const MenuTriggerButton = forwardRef<ComponentRef<typeof View>, MenuTriggerButtonProps>(
  ({ icon = 'ellipsis-vertical', label, onPress, style, ...props }, ref) => {
    const theme = useTheme();
    const labels = useLabels();
    const size = theme.sizes.touchTargetComfortable;

    return (
      <IconButton
        ref={ref}
        icon={icon}
        label={label ?? labels.more}
        {...props}
        onPress={event => {
          // On React Native Web the press would otherwise reach a clickable parent.
          event?.stopPropagation?.();
          onPress?.(event);
        }}
        style={[
          {
            flexShrink: 0,
            width: size,
            height: size,
            borderWidth: 2,
            borderColor: theme.colors.divider,
            borderRadius: theme.radius.row,
          },
          style,
        ]}
      />
    );
  }
);

MenuTriggerButton.displayName = 'MenuTriggerButton';

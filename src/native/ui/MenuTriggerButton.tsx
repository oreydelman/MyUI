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

    return (
      <IconButton
        ref={ref}
        icon={icon}
        label={label ?? labels.more}
        // Presses land on a 40 point target without the button taking that room in a dense card.
        hitSlop={(theme.sizes.touchTarget - theme.sizes.menuTrigger) / 2}
        {...props}
        onPress={event => {
          // On React Native Web the press would otherwise reach a clickable parent.
          event?.stopPropagation?.();
          onPress?.(event);
        }}
        style={[
          {
            width: theme.sizes.menuTrigger,
            height: theme.sizes.menuTrigger,
            flexShrink: 0,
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

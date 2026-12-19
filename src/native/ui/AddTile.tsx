import { type ComponentRef, forwardRef } from 'react';
import { Pressable, type PressableProps, type StyleProp, View, type ViewStyle } from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';

export interface AddTileProps extends Omit<PressableProps, 'children' | 'style' | 'onPress'> {
  /** What gets added: "New account". */
  label: string;
  onPress: () => void;
  /** `tile` fills one cell of a grid; `bar` is a full-width row. */
  variant?: 'tile' | 'bar';
  /** A short hint after the label. Only shown on a `bar`. */
  description?: string;
  icon?: IconSource;
  style?: StyleProp<ViewStyle>;
}

/**
 * A dashed outline where the next item would go. It sits inside the list or grid it adds to.
 *
 * @example
 * <AddTile label="New account" onPress={openCreate} />
 */
export const AddTile = forwardRef<ComponentRef<typeof View>, AddTileProps>(
  ({ label, onPress, variant = 'tile', description, icon = 'add', style, ...props }, ref) => {
    const theme = useTheme();
    const isBar = variant === 'bar';

    return (
      <Pressable
        ref={ref}
        accessibilityRole="button"
        accessibilityLabel={label}
        {...props}
        onPress={onPress}
        style={({ pressed }) => [
          {
            alignSelf: 'stretch',
            minHeight: isBar ? 56 : 64,
            paddingHorizontal: theme.spacing(2),
            flexDirection: isBar ? 'row' : 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: theme.spacing(isBar ? 1.25 : 0.75),
            borderWidth: 1,
            borderStyle: 'dashed',
            borderRadius: theme.radius.card,
            borderColor: pressed
              ? theme.colors.primary.main
              : alpha(theme.colors.text.secondary, 0.4),
            backgroundColor: pressed ? theme.colors.action.hover : 'transparent',
          },
          style,
        ]}
      >
        <Icon icon={icon} size={20} color="primary" />
        <AppText variant="body2" weight="semibold" color="primary" numberOfLines={1}>
          {label}
        </AppText>
        {isBar && description !== undefined && (
          <AppText
            variant="caption"
            color="text.secondary"
            numberOfLines={1}
            style={{ flexShrink: 1 }}
          >
            {description}
          </AppText>
        )}
      </Pressable>
    );
  }
);

AddTile.displayName = 'AddTile';

import { type ComponentRef, forwardRef, useState } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import type { MultiSelectItem } from './buildGroupedItems';
import { OptionRow } from './OptionRow';

export interface MultiSelectChipProps extends Omit<
  PressableProps,
  'children' | 'style' | 'onPress'
> {
  label: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** Options, optionally with headers and dividers. See `buildGroupedItems`. */
  items: MultiSelectItem[];
  style?: StyleProp<ViewStyle>;
}

/**
 * A filter chip that opens a sheet for picking several values. Not a form field.
 *
 * @example
 * <MultiSelectChip label="Rooms" items={[{ id: 'k', label: 'Kitchen' }]}
 *   selectedIds={rooms} onChange={setRooms} />
 */
export const MultiSelectChip = forwardRef<ComponentRef<typeof View>, MultiSelectChipProps>(
  ({ label, selectedIds, onChange, items, disabled, style, ...props }, ref) => {
    const theme = useTheme();
    const labels = useLabels();
    const [isOpen, setIsOpen] = useState(false);
    const isActive = selectedIds.length > 0;
    const color = isActive ? 'primary' : 'text.primary';

    const toggleItem = (id: string) =>
      onChange(
        selectedIds.includes(id) ? selectedIds.filter(other => other !== id) : [...selectedIds, id]
      );

    return (
      <>
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityLabel={label}
          {...props}
          accessibilityState={{ disabled: Boolean(disabled), expanded: isOpen, selected: isActive }}
          disabled={disabled}
          onPress={() => setIsOpen(true)}
          style={[
            styles.chip,
            {
              gap: theme.spacing(0.75),
              minHeight: theme.sizes.touchTarget,
              paddingHorizontal: theme.spacing(1.5),
              borderRadius: theme.radius.control,
              borderColor: isActive ? theme.colors.primary.main : theme.colors.divider,
              backgroundColor: isActive ? alpha(theme.colors.primary.main, 0.12) : 'transparent',
              opacity: disabled ? 0.6 : 1,
            },
            style,
          ]}
        >
          <AppText variant="body2" weight="medium" color={color} numberOfLines={1}>
            {label}
          </AppText>
          <Icon icon="chevron-down" size={16} color={color} />
        </Pressable>
        {isOpen && (
          <AppDialog isOpen closeDialog={() => setIsOpen(false)} title={label}>
            <DialogContent style={{ gap: theme.spacing(0.5) }}>
              {items.length === 0 ? (
                <AppText variant="body2" color="text.secondary">
                  {labels.noOptions}
                </AppText>
              ) : (
                items.map(item => {
                  if (item.isDivider) {
                    return <Divider key={item.id} />;
                  }

                  if (item.subheaderLabel) {
                    return (
                      <AppText
                        key={item.id}
                        variant="caption"
                        color="text.secondary"
                        accessibilityRole="header"
                        style={{ paddingHorizontal: theme.spacing(1.5) }}
                      >
                        {item.subheaderLabel}
                      </AppText>
                    );
                  }

                  return (
                    <OptionRow
                      key={item.id}
                      role="checkbox"
                      label={item.label}
                      content={item.content}
                      isSelected={selectedIds.includes(item.id)}
                      onPress={() => toggleItem(item.id)}
                    />
                  );
                })
              )}
            </DialogContent>
          </AppDialog>
        )}
      </>
    );
  }
);

MultiSelectChip.displayName = 'MultiSelectChip';

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1 },
});

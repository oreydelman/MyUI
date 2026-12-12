import { Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent, useDialogVariant } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

export interface ActionMenuItem {
  label: string;
  onPress: () => void;
  icon?: IconSource;
  /** `error` marks a destructive action. */
  color?: 'default' | 'error';
  disabled?: boolean;
  /** Explains why a disabled item can't be used. Shown under its label. */
  tooltip?: string;
  /** Separates this item from the ones above it. */
  hasDivider?: boolean;
}

export interface ActionMenuProps {
  open: boolean;
  onClose: () => void;
  items: ActionMenuItem[];
  /** Names the menu, e.g. the item it acts on. Defaults to the `more` label. */
  title?: string;
  /** Non-interactive content above the items, e.g. who is signed in. */
  header?: ReactNode;
}

// The centered dialog draws the title itself; the sheet only uses it as its accessible name.
const SheetTitle = ({ title }: { title: string }) =>
  useDialogVariant() === 'sheet' ? (
    <AppText variant="subtitle1" weight="semibold" accessibilityRole="header" numberOfLines={1}>
      {title}
    </AppText>
  ) : null;

const MenuRow = ({ item, onClose }: { item: ActionMenuItem; onClose: () => void }) => {
  const theme = useTheme();
  const { label, onPress, icon, color, disabled = false, tooltip } = item;
  const tone = disabled ? 'action.disabled' : color === 'error' ? 'error' : 'text.primary';
  const reason = disabled ? tooltip : undefined;

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityLabel={label}
      accessibilityHint={reason}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        onClose();
        onPress();
      }}
      style={({ pressed }) => [
        styles.row,
        {
          minHeight: theme.sizes.buttonHeightLarge,
          gap: theme.spacing(1.5),
          paddingHorizontal: theme.spacing(1),
          paddingVertical: theme.spacing(1),
          borderRadius: theme.radius.row,
          backgroundColor: pressed ? theme.colors.action.selected : 'transparent',
        },
      ]}
    >
      {icon && <Icon icon={icon} color={tone} />}
      <View style={styles.text}>
        <AppText color={tone}>{label}</AppText>
        {reason !== undefined && (
          <AppText variant="caption" color="text.secondary">
            {reason}
          </AppText>
        )}
      </View>
    </Pressable>
  );
};

/**
 * The overflow menu of a card or row: a bottom sheet below 900 points, centered above.
 *
 * @example
 * <ActionMenu open={isOpen} onClose={close} title="Milk"
 *   items={[{ label: 'Delete', color: 'error', onPress: confirmDelete }]} />
 */
export const ActionMenu = ({ open, onClose, items, title, header }: ActionMenuProps) => {
  const labels = useLabels();

  if (!open) {
    return null;
  }

  return (
    <AppDialog isOpen closeDialog={onClose} title={title ?? labels.more}>
      {title !== undefined && <SheetTitle title={title} />}
      <DialogContent style={styles.list}>
        {header}
        {header !== undefined && <Divider />}
        {items.map(item => (
          <Fragment key={item.label}>
            {item.hasDivider && <Divider />}
            <MenuRow item={item} onClose={onClose} />
          </Fragment>
        ))}
      </DialogContent>
    </AppDialog>
  );
};

const styles = StyleSheet.create({
  list: { gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
  text: { flex: 1 },
});

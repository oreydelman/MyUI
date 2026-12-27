import { Fragment, type ReactNode, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { floatingBorderColor } from '../../core/theme/tokens';
import { AppDialog, DialogContent, useDialogVariant } from '../dialogs/AppDialog';
import { useBackLayer } from '../hooks/useBackLayer';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';
import { getDirectionProps } from '../theme/directionProps';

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

/** Where the control that opened the menu sits in the window, from `measureInWindow`. */
export interface MenuAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ActionMenuProps {
  open: boolean;
  onClose: () => void;
  items: ActionMenuItem[];
  /** Names the menu, e.g. the item it acts on. Defaults to the `more` label. */
  title?: string;
  /** Non-interactive content above the items, e.g. who is signed in. */
  header?: ReactNode;
  /** Opens as a small menu above this spot, like the web's, instead of a sheet or dialog. */
  anchor?: MenuAnchor | null;
}

/** The distance a floating menu keeps from the window's edges, as on the web. */
const WINDOW_MARGIN = 16;
const POPOVER_MIN_WIDTH = 200;

// The centered dialog draws the title itself; the sheet only uses it as its accessible name.
const SheetTitle = ({ title }: { title: string }) =>
  useDialogVariant() === 'sheet' ? (
    <AppText variant="subtitle1" weight="semibold" accessibilityRole="header" numberOfLines={1}>
      {title}
    </AppText>
  ) : null;

const MenuRow = ({
  item,
  onClose,
  isCompact = false,
}: {
  item: ActionMenuItem;
  onClose: () => void;
  /** The floating menu's rows: the web menu's height and spacing. */
  isCompact?: boolean;
}) => {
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
          minHeight: isCompact ? theme.sizes.touchTarget : theme.sizes.buttonHeightLarge,
          gap: theme.spacing(isCompact ? 2 : 1.5),
          paddingHorizontal: theme.spacing(isCompact ? 2 : 1),
          paddingVertical: theme.spacing(isCompact ? 0.75 : 1),
          borderRadius: isCompact ? 0 : theme.radius.row,
          backgroundColor: pressed ? getPressTint(theme) : 'transparent',
        },
      ]}
    >
      {icon && <Icon icon={icon} color={tone} size={isCompact ? 20 : undefined} />}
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
 * The overflow menu of a card or row: a bottom sheet below 900 points, centered above. With an
 * `anchor` it is a small menu over that spot instead.
 *
 * @example
 * <ActionMenu open={isOpen} onClose={close} title="Milk"
 *   items={[{ label: 'Delete', color: 'error', onPress: confirmDelete }]} />
 */
export const ActionMenu = ({ open, onClose, items, title, header, anchor }: ActionMenuProps) => {
  const labels = useLabels();

  if (!open) {
    return null;
  }

  if (anchor) {
    return (
      <MenuPopover
        anchor={anchor}
        onClose={onClose}
        items={items}
        header={header}
        label={title ?? labels.more}
      />
    );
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

const MenuPopover = ({
  anchor,
  onClose,
  items,
  header,
  label,
}: Pick<ActionMenuProps, 'onClose' | 'items' | 'header'> & {
  anchor: MenuAnchor;
  label: string;
}) => {
  const theme = useTheme();
  const labels = useLabels();
  const reduced = useReducedMotion();
  const window = useWindowDimensions();
  const [width, setWidth] = useState<number | null>(null);
  const direction = getDirectionProps(theme.direction);
  // Centered over the anchor, kept inside the window.
  const centered = anchor.x + anchor.width / 2 - (width ?? POPOVER_MIN_WIDTH) / 2;
  const maxLeft = window.width - WINDOW_MARGIN - (width ?? POPOVER_MIN_WIDTH);
  const left = Math.max(WINDOW_MARGIN, Math.min(centered, maxLeft));

  useBackLayer(true, onClose, { native: false });

  return (
    <Modal
      visible
      transparent
      animationType={reduced ? 'none' : 'fade'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View {...direction.webProps} style={[styles.fill, direction.directionStyle]}>
        <Pressable
          testID="menu-backdrop"
          accessibilityLabel={labels.close}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          testID="menu-popover"
          accessibilityRole="menu"
          accessibilityLabel={label}
          accessibilityViewIsModal
          onLayout={event => setWidth(event.nativeEvent.layout.width)}
          style={[
            styles.popover,
            {
              bottom: window.height - anchor.y,
              // Window coordinates are physical, so this is `left` on purpose, not `start`.
              left,
              minWidth: POPOVER_MIN_WIDTH,
              maxWidth: window.width - WINDOW_MARGIN * 2,
              // Hidden until measured, so it does not jump sideways on the first frame.
              opacity: width === null ? 0 : 1,
              paddingVertical: theme.spacing(1),
              backgroundColor: theme.colors.background.paper,
              borderColor: floatingBorderColor,
              borderRadius: theme.radius.row,
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            },
          ]}
        >
          {header !== undefined && (
            <>
              <View
                style={{ paddingHorizontal: theme.spacing(2), paddingVertical: theme.spacing(1) }}
              >
                {header}
              </View>
              <Divider />
            </>
          )}
          {items.map((item, index) => (
            <Fragment key={item.label}>
              {item.hasDivider && (
                // Space only between items; under the header's line it sits flush, as on the web.
                <View style={{ marginVertical: index > 0 ? theme.spacing(1) : 0 }}>
                  <Divider />
                </View>
              )}
              <MenuRow item={item} onClose={onClose} isCompact />
            </Fragment>
          ))}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  popover: { position: 'absolute', borderWidth: 1, overflow: 'hidden' },
  list: { gap: 0 },
  row: { flexDirection: 'row', alignItems: 'center' },
  // Grows to fill the row without collapsing to nothing when the menu sizes itself to its text.
  text: { flexGrow: 1, flexShrink: 1 },
});

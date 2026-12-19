import { type ComponentRef, forwardRef } from 'react';
import { type GestureResponderEvent, StyleSheet, View, type ViewProps } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';

export interface EditDeleteButtonsProps extends Omit<ViewProps, 'children'> {
  /** Leave out to show only the delete button. */
  onEdit?: () => void;
  onDelete: () => void;
  /** Defaults to the `edit` label. */
  editLabel?: string;
  /** Defaults to the `delete` label. */
  deleteLabel?: string;
  disabled?: boolean;
}

/**
 * The pencil and bin at the end of a card or row. Their presses never reach the card, so a card
 * that opens on press stays closed.
 *
 * @example
 * <EditDeleteButtons onEdit={openEditor} onDelete={askToDelete} />
 */
export const EditDeleteButtons = forwardRef<ComponentRef<typeof View>, EditDeleteButtonsProps>(
  ({ onEdit, onDelete, editLabel, deleteLabel, disabled = false, style, ...props }, ref) => {
    const theme = useTheme();
    const labels = useLabels();

    const runAlone = (action: () => void) => (event: GestureResponderEvent) => {
      event.stopPropagation();
      action();
    };

    return (
      <View ref={ref} {...props} style={[styles.row, { gap: theme.spacing(0.5) }, style]}>
        {onEdit ? (
          <IconButton
            icon="pencil"
            iconSize={20}
            label={editLabel ?? labels.edit}
            onPress={runAlone(onEdit)}
            disabled={disabled}
          />
        ) : null}
        <IconButton
          icon="trash-outline"
          iconSize={20}
          color="error"
          label={deleteLabel ?? labels.delete}
          onPress={runAlone(onDelete)}
          disabled={disabled}
        />
      </View>
    );
  }
);

EditDeleteButtons.displayName = 'EditDeleteButtons';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});

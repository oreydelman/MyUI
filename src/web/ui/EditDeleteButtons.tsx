import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditIcon from '@mui/icons-material/Edit';
import IconButton from '@mui/material/IconButton';
import type { MouseEvent } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Row, type RowProps } from '../layout/Row';
import { stopReactPropagation } from '../utils/events';

export interface EditDeleteButtonsProps extends Omit<RowProps, 'children'> {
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
 * The pencil and bin at the end of a card or row. Their clicks never reach the card, so a card that
 * opens on click stays closed.
 *
 * @example
 * <EditDeleteButtons onEdit={openEditor} onDelete={askToDelete} />
 */
export const EditDeleteButtons = ({
  onEdit,
  onDelete,
  editLabel,
  deleteLabel,
  disabled = false,
  ...props
}: EditDeleteButtonsProps) => {
  const labels = useLabels();
  const editText = editLabel ?? labels.edit;
  const deleteText = deleteLabel ?? labels.delete;

  const runAlone = (action: () => void) => (event: MouseEvent) => {
    stopReactPropagation(event);
    action();
  };

  return (
    <Row spacing={0.5} {...props}>
      {onEdit && (
        <IconButton
          size="small"
          onClick={runAlone(onEdit)}
          disabled={disabled}
          title={editText}
          aria-label={editText}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      )}
      <IconButton
        size="small"
        color="error"
        onClick={runAlone(onDelete)}
        disabled={disabled}
        title={deleteText}
        aria-label={deleteText}
      >
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Row>
  );
};

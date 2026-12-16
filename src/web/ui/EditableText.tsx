import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import type { TypographyVariant } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useEffect, useRef, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { duration, media } from '../theme/tokens';

export interface EditableTextProps {
  value: string;
  /** Called with the new text when editing ends (Enter or leaving the field). */
  onChange: (value: string) => void;
  /** Shown when the value is empty, both while reading and while editing. */
  placeholder?: string;
  variant?: TypographyVariant;
  fontWeight?: number;
  maxLength?: number;
  /** Accessible name of the edit action. Defaults to the "edit" label. */
  editLabel?: string;
  /** `false` leaves no room for the pencil: hovering underlines the text instead. */
  showPencil?: boolean;
}

/**
 * Text that turns into a field in place: click it to edit, in the same type so nothing moves.
 * A pencil shows on hover, and always on touch screens. Escape throws the change away.
 *
 * @example
 * <EditableText value={title} onChange={setTitle} variant="h6" />
 */
export const EditableText = ({
  value,
  onChange,
  placeholder,
  variant = 'h6',
  fontWeight = 600,
  maxLength,
  editLabel,
  showPencil = true,
}: EditableTextProps) => {
  const labels = useLabels();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  // Escape ends editing too; blur then fires, and must not save what was thrown away.
  const isCancelled = useRef(false);

  useEffect(() => {
    if (!isEditing) {
      setDraft(value);
    }
  }, [value, isEditing]);

  const finish = () => {
    if (!isCancelled.current && draft !== value) {
      onChange(draft);
    }

    isCancelled.current = false;
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      // The hidden copy of the text sizes the field, so it stays exactly where the text was instead
      // of stretching across the row (where text in the other direction would jump to the far end).
      <Box
        sx={{
          display: 'inline-grid',
          minWidth: 48,
          maxWidth: '100%',
          '& > *': { gridArea: '1 / 1' },
        }}
      >
        <Typography
          component="span"
          variant={variant}
          aria-hidden
          sx={{ fontWeight, visibility: 'hidden', whiteSpace: 'pre', overflow: 'hidden', pe: 1 }}
        >
          {draft || placeholder || ' '}
        </Typography>
        <InputBase
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder={placeholder}
          // The user just asked to edit this text: the field takes focus where the text was.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          onFocus={event => event.target.select()}
          onBlur={finish}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              finish();
            }

            if (event.key === 'Escape') {
              isCancelled.current = true;
              setDraft(value);
              setIsEditing(false);
            }
          }}
          inputProps={{ maxLength, 'aria-label': editLabel ?? labels.edit }}
          sx={theme => ({
            ...theme.typography[variant],
            fontWeight,
            minWidth: 0,
            width: '100%',
            // Only a line under the text marks the field: no box, so the layout does not jump.
            borderBottom: `1px solid ${theme.palette.primary.main}`,
            '& input': { p: 0, height: '100%', textAlign: 'center' },
          })}
        />
      </Box>
    );
  }

  return (
    <ButtonBase
      onClick={() => setIsEditing(true)}
      aria-label={`${editLabel ?? labels.edit}: ${value || placeholder || ''}`}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        textAlign: 'start',
        borderRadius: 1,
        '& .editable-pencil': {
          opacity: 0,
          transition: `opacity ${duration.fast}ms`,
        },
        [media.canHover]: { '&:hover .editable-pencil': { opacity: 1 } },
        '&:focus-visible .editable-pencil': { opacity: 1 },
        // Touch screens have no hover, so the pencil stays visible there.
        [media.coarsePointer]: { '& .editable-pencil': { opacity: 1 } },
        [media.reducedMotion]: { '& .editable-pencil': { transition: 'none' } },
        ...(!showPencil && {
          [media.canHover]: { '&:hover .editable-text': { textDecoration: 'underline dotted' } },
          '&:focus-visible .editable-text': { textDecoration: 'underline dotted' },
        }),
      }}
    >
      <Typography
        component="span"
        className="editable-text"
        variant={variant}
        sx={{ fontWeight, color: value ? 'text.primary' : 'text.disabled' }}
      >
        {value || placeholder}
      </Typography>
      {showPencil && (
        <Box component="span" className="editable-pencil" sx={{ display: 'inline-flex' }}>
          <EditOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
        </Box>
      )}
    </ButtonBase>
  );
};

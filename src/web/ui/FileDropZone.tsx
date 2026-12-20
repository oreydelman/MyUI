import type { SvgIconComponent } from '@mui/icons-material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import Box, { type BoxProps } from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { type DragEvent, type ReactNode, useRef, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { duration, media, radius } from '../theme/tokens';
import { stopReactPropagation } from '../utils/events';
import { mergeSx } from '../utils/sx';

export type FileDropZoneProps = Omit<BoxProps, 'onDrop' | 'title'> & {
  /** The files chosen or dropped. */
  onFiles: (files: File[]) => void;
  /** The file input's `accept`, such as ".pdf" or "image/*". */
  accept?: string;
  isMultiple?: boolean;
  /** Defaults to the "drop files" label. */
  title?: string;
  /** Shown while files are dragged over the zone. */
  activeTitle?: string;
  /** Accepted types and size, such as "PDF, up to 10 MB". */
  hint?: string;
  /** A line under the hint, such as a privacy note. */
  note?: ReactNode;
  buttonLabel?: string;
  icon?: SvgIconComponent;
  /** Disables picking and dropping, for example while a file is read. */
  isDisabled?: boolean;
};

/**
 * A dashed area to add files: drop them on it, or click it to choose them.
 *
 * @example
 * <FileDropZone accept=".pdf" hint="PDF, up to 10 MB" onFiles={add} />
 */
export const FileDropZone = ({
  onFiles,
  accept,
  isMultiple = false,
  title,
  activeTitle,
  hint,
  note,
  buttonLabel,
  icon: UploadIcon = CloudUploadOutlinedIcon,
  isDisabled = false,
  sx,
  ...props
}: FileDropZoneProps) => {
  const labels = useLabels();
  const input = useRef<HTMLInputElement>(null);
  const [isOver, setIsOver] = useState(false);
  // dragleave also fires when the pointer moves onto a child: count entries instead.
  const depth = useRef(0);
  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');
  const open = () => !isDisabled && input.current?.click();

  return (
    <Box
      role="button"
      tabIndex={isDisabled ? -1 : 0}
      aria-disabled={isDisabled}
      aria-label={title ?? labels.dropFiles}
      onClick={open}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      }}
      onDragEnter={event => {
        if (isDisabled || !hasFiles(event)) {
          return;
        }

        event.preventDefault();
        depth.current += 1;
        setIsOver(true);
      }}
      onDragOver={event => {
        if (!isDisabled && hasFiles(event)) {
          event.preventDefault();
        }
      }}
      onDragLeave={() => {
        depth.current = Math.max(0, depth.current - 1);

        if (depth.current === 0) {
          setIsOver(false);
        }
      }}
      onDrop={event => {
        event.preventDefault();
        depth.current = 0;
        setIsOver(false);
        const files = Array.from(event.dataTransfer.files);

        if (!isDisabled && files.length > 0) {
          onFiles(isMultiple ? files : files.slice(0, 1));
        }
      }}
      {...props}
      sx={mergeSx(
        theme => ({
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
          p: 3,
          textAlign: 'center',
          borderRadius: `${radius.card}px`,
          border: `2px dashed ${isOver ? theme.palette.primary.main : theme.palette.divider}`,
          bgcolor: isOver ? alpha(theme.palette.primary.main, 0.1) : 'background.paper',
          cursor: isDisabled ? 'default' : 'pointer',
          opacity: isDisabled ? 0.6 : 1,
          transition: `background-color ${duration.fast}ms, border-color ${duration.fast}ms`,
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: 2,
          },
          [media.reducedMotion]: { transition: 'none' },
        }),
        sx
      )}
    >
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={isMultiple}
        hidden
        onChange={event => {
          const files = Array.from(event.target.files ?? []);
          // Cleared, so choosing the same file again still fires a change.
          event.target.value = '';

          if (files.length > 0) {
            onFiles(files);
          }
        }}
      />
      <UploadIcon sx={{ fontSize: 48, color: isOver ? 'primary.main' : 'text.secondary' }} />
      <Typography variant="body1" fontWeight={500}>
        {isOver ? (activeTitle ?? labels.dropFilesActive) : (title ?? labels.dropFiles)}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
      {typeof note === 'string' ? (
        <Typography variant="caption" color="text.secondary">
          {note}
        </Typography>
      ) : (
        note
      )}
      {!isOver && (
        <Button
          variant="outlined"
          size="small"
          disabled={isDisabled}
          onClick={event => {
            stopReactPropagation(event);
            open();
          }}
        >
          {buttonLabel ?? labels.chooseFiles}
        </Button>
      )}
    </Box>
  );
};

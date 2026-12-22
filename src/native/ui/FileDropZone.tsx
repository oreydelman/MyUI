import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { type DroppedFile, useFileDropTarget } from './useFileDropTarget';

export type { DroppedFile } from './useFileDropTarget';

export interface FileDropZoneProps {
  /** Opens the app's file picker (expo-document-picker, an input, a camera). */
  onPick: () => void;
  /** Files dropped on the zone. Browsers only: a phone has no drag and drop. */
  onDropFiles?: (files: DroppedFile[]) => void;
  /** Defaults to the "drop files" label. */
  title?: string;
  /** Shown while files are dragged over the zone. */
  activeTitle?: string;
  /** Accepted types and size, such as "PDF, up to 10 MB". */
  hint?: string;
  /** A line under the hint, such as a privacy note. */
  note?: ReactNode;
  buttonLabel?: string;
  icon?: IconSource;
  /** Disables picking and dropping, for example while a file is read. */
  isDisabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * A dashed area to add files: drop them on it in a browser, or press it to pick them.
 *
 * @example
 * <FileDropZone hint="PDF, up to 10 MB" onPick={pickFiles} onDropFiles={add} />
 */
export const FileDropZone = ({
  onPick,
  onDropFiles,
  title,
  activeTitle,
  hint,
  note,
  buttonLabel,
  icon = 'cloud-upload-outline',
  isDisabled = false,
  style,
}: FileDropZoneProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const { ref, isOver } = useFileDropTarget(onDropFiles, isDisabled);

  const primary = theme.colors.primary.main;

  return (
    <Pressable
      ref={ref}
      onPress={onPick}
      disabled={isDisabled}
      // The zone is a big tap target, but not a button itself: the "choose" button inside is the
      // one control screen readers and the keyboard reach (a button in a button is invalid on web).
      accessible={false}
      focusable={false}
      style={({ pressed }) => [
        {
          borderWidth: 2,
          borderStyle: 'dashed',
          borderRadius: theme.radius.card,
          borderColor: isOver ? primary : theme.colors.divider,
          backgroundColor: isOver
            ? alpha(primary, 0.1)
            : pressed
              ? theme.colors.action.hover
              : theme.colors.background.paper,
          padding: theme.spacing(3),
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing(1.5),
          opacity: isDisabled ? 0.6 : 1,
        },
        style,
      ]}
    >
      <Icon icon={icon} size={44} color={isOver ? 'primary' : 'text.secondary'} />
      <AppText variant="body1" weight="medium" align="center">
        {isOver ? (activeTitle ?? labels.dropFilesActive) : (title ?? labels.dropFiles)}
      </AppText>
      {hint ? (
        <AppText variant="caption" color="text.secondary" align="center">
          {hint}
        </AppText>
      ) : null}
      {typeof note === 'string' ? (
        <AppText variant="caption" color="text.secondary" align="center">
          {note}
        </AppText>
      ) : (
        note
      )}
      {!isOver && (
        <Button
          label={buttonLabel ?? labels.chooseFiles}
          variant="outlined"
          size="small"
          onPress={onPick}
          disabled={isDisabled}
        />
      )}
    </Pressable>
  );
};

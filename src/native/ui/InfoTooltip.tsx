import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';

const ICON_SIZES = { small: 20, medium: 24 } as const;

export interface InfoTooltipProps {
  content: ReactNode;
  size?: keyof typeof ICON_SIZES;
  maxWidth?: number;
  /** Accessible name of the help button, and the title of what it opens. */
  label?: string;
}

/**
 * A "?" that explains something in a small dialog on tap.
 *
 * @example
 * <InfoTooltip content="Counted from the first day of the month." />
 */
export const InfoTooltip = ({
  content,
  size = 'small',
  maxWidth = 320,
  label,
}: InfoTooltipProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const [isOpen, setIsOpen] = useState(false);
  const dimension = ICON_SIZES[size];
  const name = label ?? labels.help;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityState={{ expanded: isOpen }}
        // Enlarges the touch target without taking up room in the line.
        hitSlop={(theme.sizes.touchTarget - dimension) / 2}
        onPress={event => {
          event?.stopPropagation?.();
          setIsOpen(true);
        }}
        style={[styles.button, { width: dimension, height: dimension }]}
      >
        {({ pressed }) => (
          <Icon
            icon="help-circle-outline"
            size={dimension}
            color={pressed ? 'primary' : 'text.secondary'}
          />
        )}
      </Pressable>
      {isOpen && (
        <AppDialog
          isOpen
          closeDialog={() => setIsOpen(false)}
          title={name}
          forceDialog
          style={{ maxWidth }}
        >
          <DialogContent>
            {typeof content === 'string' || typeof content === 'number' ? (
              <AppText variant="body2">{content}</AppText>
            ) : (
              content
            )}
          </DialogContent>
        </AppDialog>
      )}
    </>
  );
};

const styles = StyleSheet.create({ button: { flexShrink: 0 } });

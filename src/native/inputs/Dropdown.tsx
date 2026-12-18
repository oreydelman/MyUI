import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useBackLayer } from '../hooks/useBackLayer';
import { useTheme } from '../theme/AppThemeProvider';
import { getDirectionProps } from '../theme/directionProps';

/** Where the field sits in the window, from `measureInWindow`. */
export interface Anchor {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GAP = 4;
const WINDOW_MARGIN = 8;

interface DropdownProps {
  anchor: Anchor;
  close: () => void;
  /** The panel's width; at least the field's is the usual choice. */
  width: number;
  maxHeight: number;
  children: ReactNode;
}

/**
 * A panel under the field it belongs to, or above it when there is more room there. It starts at the
 * field's start edge and stays inside the window.
 */
export const Dropdown = ({ anchor, close, width, maxHeight, children }: DropdownProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const window = useWindowDimensions();
  const direction = getDirectionProps(theme.direction);
  const below = window.height - (anchor.y + anchor.height) - GAP - WINDOW_MARGIN;
  const above = anchor.y - GAP - WINDOW_MARGIN;
  const opensAbove = below < Math.min(maxHeight, 180) && above > below;
  const start = theme.direction === 'rtl' ? anchor.x + anchor.width - width : anchor.x;

  useBackLayer(true, close, { native: false });

  return (
    <Modal visible transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View {...direction.webProps} style={[styles.fill, direction.directionStyle]}>
        <Pressable
          testID="dropdown-backdrop"
          accessibilityLabel={labels.close}
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <View
          testID="dropdown"
          accessibilityViewIsModal
          style={[
            styles.panel,
            opensAbove
              ? { bottom: window.height - anchor.y + GAP }
              : { top: anchor.y + anchor.height + GAP },
            {
              maxHeight: Math.min(maxHeight, opensAbove ? above : below),
              // Window coordinates are physical, so this is `left` on purpose, not `start`.
              left: Math.max(WINDOW_MARGIN, Math.min(start, window.width - width - WINDOW_MARGIN)),
              width,
              backgroundColor: theme.colors.background.paper,
              borderColor: theme.colors.divider,
              borderRadius: theme.radius.control,
              boxShadow: theme.shadows[3],
            },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: 'absolute', borderWidth: 1, overflow: 'hidden' },
});

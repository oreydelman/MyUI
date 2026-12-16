import { useEffect, useRef } from 'react';
import { AccessibilityInfo, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useIsMobile, useIsSmallScreen } from '../hooks/breakpoints';
import { useInsets } from '../hooks/useInsets';
import { AppText } from '../primitives/AppText';
import { Button } from '../primitives/Button';
import { useTheme } from '../theme/AppThemeProvider';
import { CountdownBar } from './CountdownBar';

export interface UndoSnackbarProps {
  open: boolean;
  message: string;
  onUndo: () => void;
  /** Called when the countdown ends: commit the action here. */
  onExpire: () => void;
  /** Identifies the pending action, so a new one restarts the countdown. */
  actionKey?: string | number;
  undoLabel?: string;
  /** In ms. */
  duration?: number;
  /**
   * Distance from the bottom of the parent. Defaults to clearing the bottom navigation (below 900
   * points) and the safe area. Set it when the parent already ends above them.
   */
  bottomOffset?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Offers to undo a cheap, frequent action instead of confirming it first. Drive it with
 * `useUndoableAction`. Render it as a direct child of the screen's root view.
 *
 * @example
 * <UndoSnackbar open={!!pending} actionKey={pending?.id} message="Item removed"
 *   onUndo={undo} onExpire={expire} />
 */
export const UndoSnackbar = ({
  open,
  message,
  onUndo,
  onExpire,
  actionKey,
  undoLabel,
  duration = 5000,
  bottomOffset,
  style,
}: UndoSnackbarProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const isMobile = useIsMobile();
  const isSmallScreen = useIsSmallScreen();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const expireRef = useRef(onExpire);

  // A new callback identity must not restart the countdown.
  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!open) {
      return;
    }

    timer.current = setTimeout(() => expireRef.current(), duration);

    return () => clearTimeout(timer.current);
  }, [open, actionKey, duration]);

  useEffect(() => {
    if (open) {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [open, actionKey, message]);

  if (!open) {
    return null;
  }

  const clearance = isSmallScreen
    ? theme.sizes.bottomNavHeight + theme.spacing(1)
    : theme.spacing(3);

  return (
    <View
      testID="undo-snackbar"
      style={[
        styles.position,
        { bottom: bottomOffset ?? insets.bottom + clearance, paddingHorizontal: theme.spacing(1) },
        style,
      ]}
    >
      <View
        style={[
          styles.surface,
          isMobile ? styles.full : styles.wide,
          {
            borderRadius: theme.radius.control,
            borderColor: theme.colors.divider,
            backgroundColor: theme.colors.background.paper,
            boxShadow: theme.shadows[3],
          },
        ]}
      >
        <View
          style={[
            styles.row,
            {
              gap: theme.spacing(2),
              paddingHorizontal: theme.spacing(2),
              paddingVertical: theme.spacing(1.5),
            },
          ]}
        >
          <AppText variant="body2" style={styles.message}>
            {message}
          </AppText>
          <Button
            variant="text"
            label={undoLabel ?? labels.undo}
            onPress={() => {
              clearTimeout(timer.current);
              onUndo();
            }}
          />
        </View>
        <CountdownBar key={actionKey} duration={duration} color={theme.colors.primary.main} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  position: {
    position: 'absolute',
    start: 0,
    end: 0,
    zIndex: 900,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  surface: { borderWidth: 1, overflow: 'hidden' },
  full: { alignSelf: 'stretch' },
  wide: { minWidth: 300, maxWidth: 560 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  message: { flexShrink: 1 },
});

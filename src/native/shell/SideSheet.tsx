import { type ReactNode, useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useBackLayer } from '../hooks/useBackLayer';
import { useInsets } from '../hooks/useInsets';
import { AppText } from '../primitives/AppText';
import { IconButton } from '../primitives/IconButton';
import { useTheme } from '../theme/AppThemeProvider';
import { getDirectionProps } from '../theme/directionProps';
import { useDrawer } from './DrawerContext';
import { useCloseDrag, useDrawerTransition } from './drawerMotion';

export interface SideSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /**
   * Opens the sheet with a swipe from just inside the start edge, the swipe that otherwise opens
   * the shell's drawer, while this sheet is on screen. Needs an `AppShell`.
   */
  onOpen?: () => void;
  title: string;
  /** A second line under the title, such as a file name. */
  subtitle?: string;
  children: ReactNode;
  /** Controls kept at the bottom, under a hairline. */
  footer?: ReactNode;
  /** Covers the whole window, for reading a page at full size. */
  isFullScreen?: boolean;
  /** Width on a wide window. On a phone the sheet leaves a strip of the page showing. */
  width?: number;
}

const PHONE_SHARE = 0.86;

/** Takes the shell's edge swipe for as long as an `onOpen` is given. */
const useEdgeSwipeOpen = (onOpen: (() => void) | undefined) => {
  const { claimEdgeSwipe } = useDrawer();
  const latest = useRef(onOpen);
  latest.current = onOpen;
  const isClaiming = onOpen !== undefined;

  useEffect(() => {
    if (!isClaiming) {
      return;
    }

    return claimEdgeSwipe(() => latest.current?.());
  }, [isClaiming, claimEdgeSwipe]);
};

/**
 * A panel that slides in from the reading start, over the page, for looking at something beside
 * what it belongs to (the original of a file under review). Closes on the backdrop, the close
 * button, Back and a drag back toward its edge, which it follows. With `onOpen`, a swipe from just
 * inside the start edge opens it (in place of the drawer). The page under it keeps its scroll
 * position.
 *
 * @example
 * <SideSheet isOpen={open} onClose={close} title="Original file" subtitle={name}>…</SideSheet>
 */
export const SideSheet = ({
  isOpen,
  onClose,
  onOpen,
  title,
  subtitle,
  children,
  footer,
  isFullScreen = false,
  width: wideWidth = 520,
}: SideSheetProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const insets = useInsets();
  const window = useWindowDimensions();
  const isRtl = theme.direction === 'rtl';
  const width = isFullScreen
    ? window.width
    : Math.min(wideWidth, Math.round(window.width * PHONE_SHARE));
  const { isMounted, progress, reduceMotion } = useDrawerTransition(isOpen);
  const closeDrag = useCloseDrag({ progress, width, isRtl, reduceMotion, onClose });

  useBackLayer(isOpen, onClose, { native: false });
  useEdgeSwipeOpen(onOpen);

  if (!isMounted) {
    return null;
  }

  const direction = getDirectionProps(theme.direction);
  const hiddenOffset = isRtl ? width : -width;

  return (
    <Modal
      testID="side-sheet-modal"
      visible
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <View {...direction.webProps} {...closeDrag} style={[styles.fill, direction.directionStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]}>
          <Pressable
            testID="side-sheet-backdrop"
            accessibilityRole="button"
            accessibilityLabel={labels.close}
            onPress={onClose}
            style={[styles.fill, { backgroundColor: theme.colors.backdrop }]}
          />
        </Animated.View>
        <Animated.View
          testID="side-sheet"
          accessibilityViewIsModal
          accessibilityLabel={title}
          style={[
            styles.panel,
            {
              width,
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
              backgroundColor: theme.colors.background.default,
              boxShadow: theme.shadows[3],
              borderTopEndRadius: isFullScreen ? 0 : theme.radius.dialog,
              borderBottomEndRadius: isFullScreen ? 0 : theme.radius.dialog,
              transform: [
                {
                  translateX: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [hiddenOffset, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View
            style={[
              styles.header,
              { padding: theme.spacing(2), paddingBottom: theme.spacing(1), gap: theme.spacing(1) },
            ]}
          >
            <View style={styles.titles}>
              <AppText variant="h6" weight="bold" accessibilityRole="header" numberOfLines={1}>
                {title}
              </AppText>
              {subtitle ? (
                <AppText variant="body2" color="text.secondary" numberOfLines={1}>
                  {subtitle}
                </AppText>
              ) : null}
            </View>
            <IconButton icon="close" label={labels.close} onPress={onClose} />
          </View>
          <View style={[styles.body, { paddingHorizontal: theme.spacing(2) }]}>{children}</View>
          {footer ? (
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.colors.divider,
                padding: theme.spacing(1.5),
              }}
            >
              {footer}
            </View>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: 'absolute', top: 0, bottom: 0, start: 0 },
  header: { flexDirection: 'row', alignItems: 'flex-start' },
  titles: { flex: 1, minWidth: 0, gap: 2 },
  body: { flex: 1, minHeight: 0 },
});

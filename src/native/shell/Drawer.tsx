import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, PanResponder, Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { useBackLayer } from '../hooks/useBackLayer';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { type ColorModeStorage, useTheme } from '../theme/AppThemeProvider';
import { getDirectionProps } from '../theme/directionProps';
import { dragProgress, isCloseSwipe, shouldCloseOnRelease } from './drawerSwipe';
import type { NavSection } from './navigation';
import { type NavHighlight, NavList } from './NavList';
import { SidebarContext } from './SidebarContext';
import { SidebarFrame, type SidebarSlots } from './SidebarFrame';
import { useSideInsets } from './useSideInsets';

export interface DrawerProps extends SidebarSlots {
  isOpen: boolean;
  onClose: () => void;
  sections: NavSection[];
  pathname: string;
  /** The drawer calls `onClose` before this. */
  onNavigate: (route: string) => void;
  highlight?: NavHighlight;
  /** Remembers which sections the user collapsed, e.g. `AsyncStorage`. Keep it stable. */
  storage?: ColorModeStorage;
  storageKey?: string;
}

const parseIds = (stored: string | null | undefined): string[] => {
  const parsed: unknown = JSON.parse(stored ?? '[]');

  return Array.isArray(parsed) ? parsed.filter(id => typeof id === 'string') : [];
};

// Sections start open; only the ones the user collapsed are remembered.
const useCollapsedSections = (storage: ColorModeStorage | undefined, storageKey: string) => {
  const [collapsed, setCollapsed] = useState<string[]>([]);

  useEffect(() => {
    let isCurrent = true;

    const restore = async () => {
      try {
        const stored = await storage?.getItem(storageKey);

        if (isCurrent && stored) {
          setCollapsed(parseIds(stored));
        }
      } catch {
        // An unreadable store leaves every section open.
      }
    };

    void restore();

    return () => {
      isCurrent = false;
    };
  }, [storage, storageKey]);

  const toggle = (id: string) => {
    const next = collapsed.includes(id)
      ? collapsed.filter(other => other !== id)
      : [...collapsed, id];

    setCollapsed(next);
    // Without storage the choice lasts until the app restarts.
    void Promise.resolve(storage?.setItem(storageKey, JSON.stringify(next))).catch(() => {});
  };

  return { collapsed, toggle };
};

/** Drives the slide, and keeps the modal mounted until the way out has finished. */
const useDrawerTransition = (isOpen: boolean) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [isMounted, setIsMounted] = useState(isOpen);

  if (isOpen && !isMounted) {
    setIsMounted(true);
  }

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (reduceMotion) {
      progress.setValue(isOpen ? 1 : 0);
      setIsMounted(isOpen);

      return;
    }

    const animation = Animated.timing(progress, {
      toValue: isOpen ? 1 : 0,
      duration: isOpen ? theme.duration.slow : theme.duration.base,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    animation.start(({ finished }) => {
      if (finished && !isOpen) {
        setIsMounted(false);
      }
    });

    return () => animation.stop();
  }, [isOpen, isMounted, reduceMotion, progress, theme.duration.base, theme.duration.slow]);

  return { isMounted, progress, reduceMotion };
};

/**
 * Dragging the open drawer back toward the start edge: it follows the finger, and on release it
 * closes when dragged past a third of its width or flicked, or slides back open.
 */
const useCloseDrag = (options: {
  progress: Animated.Value;
  width: number;
  isRtl: boolean;
  reduceMotion: boolean;
  onClose: () => void;
}) => {
  const theme = useTheme();
  const latest = useRef({ ...options, duration: theme.duration.base });
  latest.current = { ...options, duration: theme.duration.base };

  return useMemo(() => {
    const reopen = () => {
      const { progress, reduceMotion, duration } = latest.current;

      if (reduceMotion) {
        progress.setValue(1);

        return;
      }

      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    };

    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) =>
        isCloseSwipe({ dx: g.dx, dy: g.dy, isRtl: latest.current.isRtl }),
      onPanResponderGrant: () => latest.current.progress.stopAnimation(),
      onPanResponderMove: (_, g) => {
        const { progress, isRtl, width } = latest.current;
        progress.setValue(dragProgress({ dx: g.dx, isRtl, width }));
      },
      onPanResponderRelease: (_, g) => {
        const { isRtl, width, onClose } = latest.current;

        if (shouldCloseOnRelease({ dx: g.dx, vx: g.vx, isRtl, width })) {
          onClose();

          return;
        }
        reopen();
      },
      onPanResponderTerminate: reopen,
    }).panHandlers;
  }, []);
};

/**
 * Phone navigation that slides in from the reading start. Closes on a choice, the backdrop,
 * Android back and a drag back toward the start edge, which it follows. `AppShell` renders it; open it with `useDrawer`.
 *
 * @example
 * <Drawer isOpen={isOpen} onClose={close} sections={sections} pathname={pathname} onNavigate={go} />
 */
export const Drawer = ({
  isOpen,
  onClose,
  sections,
  pathname,
  onNavigate,
  highlight = 'sliding',
  storage,
  storageKey = 'myui:collapsedSidebarSections',
  brand,
  headerContent,
  footer,
}: DrawerProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const { start } = useSideInsets();
  const { collapsed, toggle } = useCollapsedSections(storage, storageKey);
  const { isMounted, progress, reduceMotion } = useDrawerTransition(isOpen);
  const width = theme.sizes.sidebarWidth + start;
  const closeDrag = useCloseDrag({
    progress,
    width,
    isRtl: theme.direction === 'rtl',
    reduceMotion,
    onClose,
  });

  useBackLayer(isOpen, onClose, { native: false });

  const context = useMemo(
    () => ({ expanded: true, isDrawer: true, closeDrawer: onClose }),
    [onClose]
  );
  const navigate = (route: string) => {
    onClose();
    onNavigate(route);
  };

  if (!isMounted) {
    return null;
  }

  const direction = getDirectionProps(theme.direction);
  // Transforms are not mirrored: the hidden position is past whichever edge is the start.
  const hiddenOffset = theme.direction === 'rtl' ? width : -width;

  return (
    <Modal
      testID="drawer-modal"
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
            testID="drawer-backdrop"
            accessibilityRole="button"
            accessibilityLabel={labels.close}
            onPress={onClose}
            style={[styles.fill, { backgroundColor: theme.colors.backdrop }]}
          />
        </Animated.View>
        <Animated.View
          testID="drawer"
          accessibilityViewIsModal
          style={[
            styles.panel,
            {
              width,
              paddingStart: start,
              backgroundColor: theme.colors.background.paper,
              boxShadow: theme.shadows[3],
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
          <SidebarContext.Provider value={context}>
            <SidebarFrame
              brand={brand}
              headerContent={headerContent}
              footer={footer}
              onNavigate={navigate}
            >
              <NavList
                sections={sections}
                pathname={pathname}
                onNavigate={navigate}
                highlight={highlight}
                isSectionOpen={section => !section.title || !collapsed.includes(section.id)}
                onToggleSection={toggle}
              />
            </SidebarFrame>
          </SidebarContext.Provider>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: 'absolute', top: 0, bottom: 0, start: 0, maxWidth: '85%' },
});

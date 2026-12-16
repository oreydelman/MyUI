import { type ComponentRef, createContext, useContext, useMemo, useRef } from 'react';
import type { ScrollView } from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';

/** Scrolls the surrounding list just far enough to show everything above `bottom`. */
type RevealBottom = (bottom: number) => void;

export const RevealBottomContext = createContext<RevealBottom>(() => {});

export const useRevealBottom = () => useContext(RevealBottomContext);

/** The scroll side of `useRevealBottom`: spread `scrollProps` on the `ScrollView`. */
export const useRevealOnScroll = () => {
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const viewportHeight = useRef(0);
  const pendingBottom = useRef<number | null>(null);

  return useMemo(() => {
    const revealBottom: RevealBottom = bottom => {
      // Children report their layout before the scroll view knows its own height.
      if (viewportHeight.current === 0) {
        pendingBottom.current = bottom;

        return;
      }

      const target = bottom - viewportHeight.current;

      if (target > offset.current) {
        scrollRef.current?.scrollTo({ y: target, animated: !reduceMotion });
      }
    };

    const scrollProps = {
      ref: scrollRef,
      scrollEventThrottle: 16,
      onScroll: (event: { nativeEvent: { contentOffset: { y: number } } }) => {
        offset.current = event.nativeEvent.contentOffset.y;
      },
      onLayout: (event: { nativeEvent: { layout: { height: number } } }) => {
        viewportHeight.current = event.nativeEvent.layout.height;

        if (pendingBottom.current !== null) {
          revealBottom(pendingBottom.current);
          pendingBottom.current = null;
        }
      },
    };

    return { revealBottom, scrollProps };
  }, [reduceMotion]);
};

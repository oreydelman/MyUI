import { useEffect, useRef } from 'react';

/**
 * Makes the drawer's slide start from where the finger let go of it.
 *
 * Why: before it slides, MUI's `Slide` measures the paper with its transform cleared, and the
 * browser takes that cleared (fully open) state as the slide's starting point. A drawer released
 * mid-swipe therefore flashed fully open before it slid away or snapped open. Pass the returned
 * callbacks to the drawer's `Slide`.
 */
export const useSwipeReleasePosition = () => {
  const paperRef = useRef<HTMLElement | null>(null);
  const releasedAtRef = useRef<string | null>(null);

  useEffect(() => {
    // Capture runs before MUI's own touchend handler moves the paper or starts the slide.
    const rememberReleasePosition = () => {
      const transform = paperRef.current?.style.transform;

      if (!transform) {
        return;
      }

      releasedAtRef.current = transform;
      // The slide that a release starts begins in the same frame; later slides are not swipes.
      requestAnimationFrame(() => {
        releasedAtRef.current = null;
      });
    };

    document.addEventListener('touchend', rememberReleasePosition, { capture: true });

    return () =>
      document.removeEventListener('touchend', rememberReleasePosition, { capture: true });
  }, []);

  const trackPaper = (node: HTMLElement) => {
    paperRef.current = node;
  };

  const startFromReleasePosition = (node: HTMLElement) => {
    const releasedAt = releasedAtRef.current;

    if (!releasedAt) {
      return;
    }

    const { transform, transition } = node.style;
    node.style.transition = 'none';
    node.style.transform = releasedAt;
    // Reading layout makes the browser take the release position as the slide's start.
    void node.offsetWidth;
    node.style.transition = transition;
    node.style.transform = transform;
  };

  return {
    onEnter: trackPaper,
    onEntering: startFromReleasePosition,
    // Not `onExit`: `Slide` measures the paper again in an effect that runs after `onExit`.
    onExiting: startFromReleasePosition,
  };
};

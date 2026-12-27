import { useEffect, useRef, useState } from 'react';

import {
  getSheetOffset,
  SHEET_CLOSE_SPRING,
  SHEET_DRAG,
  SHEET_RETURN_SPRING,
  shouldCloseSheet,
} from '../../core/motion/sheetDrag';
import { getSpringState, type Spring } from '../../core/motion/spring';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
/** Enough to fill `SHEET_DRAG.flickWindow` on a 120Hz screen. */
const MAX_SAMPLES = 12;

interface Point {
  x: number;
  y: number;
}

interface Drag {
  from: Point;
  /** Finger height at which the sheet would be at rest. Set once the touch counts as a drag. */
  restY: number | null;
  samples: { y: number; time: number }[];
}

const getAncestors = (target: EventTarget | null, sheet: HTMLElement) => {
  const ancestors: Element[] = [];
  let element = target instanceof Element ? target : null;

  while (element && sheet.contains(element)) {
    ancestors.push(element);
    element = element.parentElement;
  }

  return ancestors;
};

/** Sliders, sortable rows and drawing areas opt out of browser gestures; a sheet leaves them too. */
const handlesOwnDrag = (element: Element) => getComputedStyle(element).touchAction === 'none';

const isBeingEdited = (element: Element) =>
  element === document.activeElement &&
  element.matches('input, textarea, [contenteditable="true"]');

const isScrollable = (element: Element) => {
  const { overflowY } = getComputedStyle(element);

  return (
    (overflowY === 'auto' || overflowY === 'scroll') && element.scrollHeight > element.clientHeight
  );
};

const getOffset = (sheet: HTMLElement) => {
  const { transform } = getComputedStyle(sheet);

  return transform && transform !== 'none' ? new DOMMatrixReadOnly(transform).m42 : 0;
};

const getVelocity = ({ samples }: Drag, now: number) => {
  const last = samples.at(-1);
  const hasPaused = !last || now - last.time > SHEET_DRAG.flickWindow;

  if (hasPaused) {
    return 0;
  }

  // On a slow phone the moves come far apart, so the one before the last always counts.
  const first =
    samples.find(({ time }) => last.time - time <= SHEET_DRAG.flickWindow && time < last.time) ??
    samples.at(-2);

  return first && last.time > first.time ? (last.y - first.y) / (last.time - first.time) : 0;
};

/**
 * Lets a bottom sheet be dragged and flicked closed. It writes to the elements directly, so a move
 * never re-renders. Touches drag from anywhere, except where the content still has room to scroll
 * up; a mouse drags from the handle. Put the refs on the sheet's paper and its handle.
 *
 * @example
 * const { sheetRef, handleRef } = useSheetDrag(isOpen, closeSheet);
 */
export const useSheetDrag = (isOpen: boolean, closeSheet: () => void) => {
  const [sheet, sheetRef] = useState<HTMLElement | null>(null);
  const [handle, handleRef] = useState<HTMLElement | null>(null);
  const latest = useRef({ isOpen, closeSheet });

  useEffect(() => {
    latest.current = { isOpen, closeSheet };
  });

  useEffect(() => {
    if (!sheet || !isOpen) {
      return;
    }

    const backdrop = sheet.parentElement?.querySelector<HTMLElement>(':scope > .MuiBackdrop-root');
    const surface = getComputedStyle(sheet);
    const restShadow = surface.boxShadow === 'none' ? '' : `, ${surface.boxShadow}`;
    // Lifting the sheet would show the page under it; its own color fills the gap.
    const liftedShadow = `0 ${SHEET_DRAG.maxLift}px 0 ${surface.backgroundColor}${restShadow}`;
    let drag: Drag | null = null;
    let frame = 0;

    const place = (offset: number) => {
      sheet.style.transition = 'none';
      // No transform at rest: it would trap `position: fixed` content inside the sheet.
      sheet.style.transform = offset === 0 ? '' : `translateY(${offset}px)`;
      sheet.style.boxShadow = offset < 0 ? liftedShadow : '';

      if (backdrop) {
        backdrop.style.transition = 'none';
        backdrop.style.opacity = `${Math.min(1, Math.max(0, 1 - offset / sheet.offsetHeight))}`;
      }
    };

    const springTo = (
      target: number,
      spring: Spring,
      velocity: number,
      hasArrived: (offset: number, elapsed: number) => boolean,
      onArrive?: () => void
    ) => {
      const start = { position: getOffset(sheet), velocity };
      const startTime = performance.now();
      const isInstant = window.matchMedia(REDUCED_MOTION_QUERY).matches;

      const step = () => {
        const elapsed = performance.now() - startTime;
        const { position } = getSpringState(spring, start, target, elapsed);

        if (isInstant || hasArrived(position, elapsed)) {
          place(target);
          onArrive?.();

          return;
        }

        place(position);
        frame = requestAnimationFrame(step);
      };

      cancelAnimationFrame(frame);
      step();
    };

    const settle = (velocity = 0) =>
      springTo(
        0,
        SHEET_RETURN_SPRING,
        velocity,
        (_, elapsed) => elapsed > SHEET_RETURN_SPRING.duration * 3
      );

    const close = (velocity: number) => {
      const height = sheet.offsetHeight;

      springTo(
        height,
        SHEET_CLOSE_SPRING,
        velocity,
        offset => offset >= height - 1,
        () => {
          // An app that keeps the dialog mounted plays its own slide out, which starts from the
          // open position; the sheet is already gone.
          sheet.style.visibility = 'hidden';
          latest.current.closeSheet();
          frame = requestAnimationFrame(() => {
            // The app kept it open, for example while a form is being saved.
            if (latest.current.isOpen) {
              sheet.style.visibility = '';
              settle();
            }
          });
        }
      );
    };

    const begin = (from: Point, time: number) => {
      drag = { from, restY: null, samples: [{ y: from.y, time }] };
    };

    const pickUp = (current: Drag, y: number) => {
      // It may still be moving: take it from where it is.
      cancelAnimationFrame(frame);
      current.restY = y - getOffset(sheet);
    };

    const follow = (current: Drag, y: number, time: number) => {
      current.samples = [...current.samples.slice(1 - MAX_SAMPLES), { y, time }];
      place(getSheetOffset(y - (current.restY ?? y)));
    };

    const end = (time: number) => {
      const finished = drag;
      drag = null;

      if (!finished || finished.restY === null) {
        return;
      }

      const velocity = getVelocity(finished, time);
      const isClosing = shouldCloseSheet({
        offset: getOffset(sheet),
        velocity,
        height: sheet.offsetHeight,
      });

      if (isClosing) {
        close(velocity);
      } else {
        settle(velocity);
      }
    };

    let scrollers: Element[] = [];

    const startTouch = (event: TouchEvent) => {
      const touch = event.touches[0];

      if (event.touches.length > 1 || !touch) {
        // A second finger ends the drag where it is.
        end(event.timeStamp);

        return;
      }

      const ancestors = getAncestors(event.target, sheet);

      if (!ancestors.some(element => handlesOwnDrag(element) || isBeingEdited(element))) {
        scrollers = ancestors.filter(isScrollable);
        begin({ x: touch.clientX, y: touch.clientY }, event.timeStamp);
      }
    };

    const moveTouch = (event: TouchEvent) => {
      const touch = event.touches[0];

      if (!drag || !touch) {
        return;
      }

      const { clientX: x, clientY: y } = touch;

      if (drag.restY === null) {
        const down = y - drag.from.y;
        const sideways = Math.abs(x - drag.from.x);
        // Up belongs to the content's scrolling. With nothing to scroll, the sheet itself resists.
        const isForSheet =
          down > 0
            ? scrollers.every(element => element.scrollTop <= 0)
            : down < 0 && scrollers.length === 0;
        const canClaim = isForSheet && Math.abs(down) > sideways && event.cancelable;

        if (Math.hypot(down, sideways) < SHEET_DRAG.slop) {
          // Left alone, the first small move would already start the browser's own scroll.
          if (canClaim && scrollers.length > 0) {
            event.preventDefault();
          }

          return;
        }

        if (!canClaim) {
          drag = null;

          return;
        }

        pickUp(drag, y);
      }

      event.preventDefault();
      follow(drag, y, event.timeStamp);
    };

    const endTouch = (event: TouchEvent) => end(event.timeStamp);

    const startMouse = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button === 0) {
        handle?.setPointerCapture(event.pointerId);
        begin({ x: event.clientX, y: event.clientY }, event.timeStamp);
      }
    };

    const moveMouse = (event: PointerEvent) => {
      if (!drag || event.pointerType !== 'mouse') {
        return;
      }

      if (drag.restY === null) {
        pickUp(drag, drag.from.y);
      }

      follow(drag, event.clientY, event.timeStamp);
    };

    const endMouse = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        end(event.timeStamp);
      }
    };

    sheet.addEventListener('touchstart', startTouch, { passive: true });
    sheet.addEventListener('touchmove', moveTouch, { passive: false });
    sheet.addEventListener('touchend', endTouch);
    sheet.addEventListener('touchcancel', endTouch);
    handle?.addEventListener('pointerdown', startMouse);
    handle?.addEventListener('pointermove', moveMouse);
    handle?.addEventListener('pointerup', endMouse);
    handle?.addEventListener('pointercancel', endMouse);

    return () => {
      cancelAnimationFrame(frame);
      sheet.removeEventListener('touchstart', startTouch);
      sheet.removeEventListener('touchmove', moveTouch);
      sheet.removeEventListener('touchend', endTouch);
      sheet.removeEventListener('touchcancel', endTouch);
      handle?.removeEventListener('pointerdown', startMouse);
      handle?.removeEventListener('pointermove', moveMouse);
      handle?.removeEventListener('pointerup', endMouse);
      handle?.removeEventListener('pointercancel', endMouse);
    };
  }, [sheet, handle, isOpen]);

  // Opened again before the slide out finished: the same element is still there, hidden.
  useEffect(() => {
    if (sheet && isOpen) {
      sheet.style.visibility = '';
    }
  }, [sheet, isOpen]);

  return { sheetRef, handleRef };
};

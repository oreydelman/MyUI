import { useEffect, useRef } from 'react';

import {
  addDragToTilt,
  type Tilt,
  TILT_DEFAULTS,
  type TiltOptions,
  tiltTowardPoint,
} from '../../core/hooks/tilt';

const SETTLE_TRANSITION = 'transform .45s cubic-bezier(.2,1,.3,1)';
const PRESS_TRANSITION = 'transform .12s ease-out';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  tilt: Tilt;
}

const writeTilt = (element: HTMLElement, { x, y }: Tilt, scale = 1) => {
  element.style.transform = `rotateX(${x}deg) rotateY(${y}deg) scale(${scale})`;
};

const shareOf = (area: HTMLElement, event: PointerEvent) => {
  const rect = area.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) / Math.max(rect.width, 1),
    y: (event.clientY - rect.top) / Math.max(rect.height, 1),
  };
};

const isInside = ({ x, y }: { x: number; y: number }) => x >= 0 && x <= 1 && y >= 0 && y <= 1;

/**
 * Tilts an element in 3D toward the mouse, and with a press or drag on touch, then settles it back.
 * It writes the transform straight to the element, so moving the pointer never re-renders. Give the
 * element's parent `perspective` (`TILT_PERSPECTIVE`) and keep the parent still: touches and the
 * hover area are read from it, because a tilting element keeps moving its own hit area.
 *
 * @example
 * const cardRef = useTilt({ hoverScope: 'element', isDraggable: false });
 * return (
 *   <Box sx={{ perspective: `${TILT_PERSPECTIVE}px` }}>
 *     <Box ref={cardRef} sx={{ transformStyle: 'preserve-3d' }}>…</Box>
 *   </Box>
 * );
 */
export const useTilt = <T extends HTMLElement = HTMLDivElement>(options: TiltOptions = {}) => {
  const elementRef = useRef<T>(null);
  const { isDisabled = false } = options;
  const hoverDegrees = options.hoverDegrees ?? TILT_DEFAULTS.hoverDegrees;
  const dragDegrees = options.dragDegrees ?? TILT_DEFAULTS.dragDegrees;
  const dragDegreesPerWidth = options.dragDegreesPerWidth ?? TILT_DEFAULTS.dragDegreesPerWidth;
  const pressedScale = options.pressedScale ?? TILT_DEFAULTS.pressedScale;
  const isDraggable = options.isDraggable ?? TILT_DEFAULTS.isDraggable;
  const hoverScope = options.hoverScope ?? TILT_DEFAULTS.hoverScope;

  useEffect(() => {
    const element = elementRef.current;

    if (isDisabled || !element || window.matchMedia?.(REDUCED_MOTION_QUERY).matches) {
      return;
    }

    const area = element.parentElement ?? element;
    const restoreArea = { touchAction: area.style.touchAction, userSelect: area.style.userSelect };
    let drag: Drag | null = null;

    const settle = () => {
      element.style.transition = SETTLE_TRANSITION;
      element.style.transform = '';
    };

    const startDrag = (event: PointerEvent) => {
      event.preventDefault();
      area.setPointerCapture(event.pointerId);
      const share = shareOf(area, event);

      drag = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        tilt: tiltTowardPoint(share.x, share.y, hoverDegrees),
      };
      // A press alone already lifts it, so a long press on a phone is answered.
      element.style.transition = PRESS_TRANSITION;
      writeTilt(element, drag.tilt, pressedScale);
    };

    const followDrag = (current: Drag, event: PointerEvent) => {
      current.tilt = addDragToTilt(
        current.tilt,
        { x: event.clientX - current.x, y: event.clientY - current.y },
        dragDegreesPerWidth / area.offsetWidth,
        dragDegrees
      );
      current.x = event.clientX;
      current.y = event.clientY;
      element.style.transition = 'none';
      writeTilt(element, current.tilt, pressedScale);
    };

    const followMouse = (event: PointerEvent) => {
      const share = shareOf(area, event);

      if (hoverScope === 'element' && !isInside(share)) {
        settle();

        return;
      }

      element.style.transition = SETTLE_TRANSITION;
      writeTilt(element, tiltTowardPoint(share.x, share.y, hoverDegrees));
    };

    const move = (event: PointerEvent) => {
      if (drag && drag.pointerId === event.pointerId) {
        followDrag(drag, event);
      } else if (!drag && event.pointerType === 'mouse') {
        followMouse(event);
      }
    };

    const endDrag = (event: PointerEvent) => {
      if (drag?.pointerId !== event.pointerId) {
        return;
      }

      drag = null;
      settle();
    };

    // The long press menu would cancel the drag halfway.
    const blockLongPressMenu = (event: Event) => event.preventDefault();

    element.style.transition = SETTLE_TRANSITION;
    window.addEventListener('pointermove', move);

    if (isDraggable) {
      area.style.touchAction = 'none';
      area.style.userSelect = 'none';
      area.addEventListener('contextmenu', blockLongPressMenu);
      area.addEventListener('pointerdown', startDrag);
      area.addEventListener('lostpointercapture', endDrag);
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
    }

    return () => {
      window.removeEventListener('pointermove', move);
      area.removeEventListener('contextmenu', blockLongPressMenu);
      area.removeEventListener('pointerdown', startDrag);
      area.removeEventListener('lostpointercapture', endDrag);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      area.style.touchAction = restoreArea.touchAction;
      area.style.userSelect = restoreArea.userSelect;
      element.style.transition = '';
      element.style.transform = '';
    };
  }, [
    isDisabled,
    hoverDegrees,
    dragDegrees,
    dragDegreesPerWidth,
    pressedScale,
    isDraggable,
    hoverScope,
  ]);

  return elementRef;
};

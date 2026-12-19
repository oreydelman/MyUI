/** Rotation in degrees around the horizontal (`x`) and vertical (`y`) axes. */
export interface Tilt {
  x: number;
  y: number;
}

export interface TiltOptions {
  /** Off: the element stays flat. Reduced motion also turns it off. */
  isDisabled?: boolean;
  /** Largest tilt while a mouse moves over it. */
  hoverDegrees?: number;
  /** Largest tilt while dragged. */
  dragDegrees?: number;
  /** Degrees added for a drag across the element's whole width. */
  dragDegreesPerWidth?: number;
  /** Size while pressed or dragged. */
  pressedScale?: number;
  /** A press or drag tilts it. Off leaves touches to the page, so it still scrolls. */
  isDraggable?: boolean;
  /** `window`: it leans toward the mouse anywhere on the page. `element`: only while the mouse is over it. */
  hoverScope?: 'window' | 'element';
}

export const TILT_DEFAULTS = {
  hoverDegrees: 22,
  dragDegrees: 40,
  dragDegreesPerWidth: 60,
  pressedScale: 1.05,
  isDraggable: true,
  hoverScope: 'window',
} as const satisfies Required<Omit<TiltOptions, 'isDisabled'>>;

/** Perspective the still parent needs so the tilt reads as depth. */
export const TILT_PERSPECTIVE = 700;

export const FLAT_TILT: Tilt = { x: 0, y: 0 };

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/**
 * Leans toward a point given as a share of the element's size (0 to 1 across, 0 to 1 down),
 * so the side under the pointer comes forward.
 */
export const tiltTowardPoint = (shareX: number, shareY: number, maxDegrees: number): Tilt => {
  const fromCenterX = clamp(shareX - 0.5, 0.5);
  const fromCenterY = clamp(shareY - 0.5, 0.5);

  return { x: -fromCenterY * 2 * maxDegrees, y: fromCenterX * 2 * maxDegrees };
};

/** Adds a drag step to the last tilt, so reversing at the limit answers at once. */
export const addDragToTilt = (
  tilt: Tilt,
  moved: { x: number; y: number },
  degreesPerPixel: number,
  maxDegrees: number
): Tilt => ({
  x: clamp(tilt.x - moved.y * degreesPerPixel, maxDegrees),
  y: clamp(tilt.y + moved.x * degreesPerPixel, maxDegrees),
});

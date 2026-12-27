/** Runs a Web Animation unless motion is reduced or the browser has none. */
export const animateElement = (
  element: HTMLElement,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions
): Animation | undefined => {
  const isMotionReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isMotionReduced || typeof element.animate !== 'function') {
    return undefined;
  }

  return element.animate(keyframes, options);
};

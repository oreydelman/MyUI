import { useEffect, useRef } from 'react';

import { getAppBackStack } from '../../core/hooks/backStack';

/**
 * While `active`, the phone's Back (and the browser's) calls `back` instead of leaving the page:
 * closing a menu, sheet, dialog or expanded row, or going to the previous step of a form. Layers
 * stack, so one press undoes only the newest. MyUI's own dialogs, menus and pickers already do this.
 *
 * @example
 * useBackLayer(step > 1, () => setStep(step - 1));
 */
export const useBackLayer = (active: boolean, back: () => void) => {
  const latest = useRef(back);

  useEffect(() => {
    latest.current = back;
  });

  useEffect(() => {
    const stack = active ? getAppBackStack() : null;

    if (!stack) {
      return;
    }
    const layer = { back: () => latest.current() };
    stack.add(layer);

    return () => stack.remove(layer);
  }, [active]);
};

/**
 * Leaves the page from the app with a router's `back()` while layers may be open, so the press isn't
 * taken as closing one of them.
 *
 * @example
 * leaveBackLayers(() => navigate(-1));
 */
export const leaveBackLayers = (then: () => void) => {
  const stack = getAppBackStack();

  if (stack) {
    stack.leave(then);
  } else {
    then();
  }
};

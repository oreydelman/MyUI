import type { SyntheticEvent } from 'react';

/**
 * Keeps an event from the React parents (a clickable card around a dialog, menu or button) while
 * the browser event carries on. React's `stopPropagation` also stops the browser event, which hides
 * the click from document listeners such as MUI's `ClickAwayListener`: a date picker or popper
 * opened inside a dialog then never closed on an outside tap.
 */
export const stopReactPropagation = (event: SyntheticEvent) => {
  event.isPropagationStopped = () => true;
};

import { useCallback, useState } from 'react';

/**
 * Open/closed state with stable `open` and `close` callbacks.
 *
 * @example
 * const [isOpen, open, close] = useOpen();
 */
export const useOpen = (initialState = false): [boolean, () => void, () => void] => {
  const [isOpen, setIsOpen] = useState(initialState);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return [isOpen, open, close];
};

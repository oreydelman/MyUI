import { useRef, useState } from 'react';

/**
 * Runs a dialog's primary action once at a time. It calls `onDone` when the action succeeds; an
 * action that throws, or resolves to `false`, leaves the dialog open.
 */
export const usePendingSubmit = (onDone: () => void, onError?: (error: unknown) => void) => {
  const [isRunning, setIsRunning] = useState(false);
  const isRunningRef = useRef(false);

  const run = async (action: () => unknown) => {
    if (isRunningRef.current) {
      return;
    }

    isRunningRef.current = true;

    try {
      let result = action();

      if (result instanceof Promise) {
        setIsRunning(true);
        result = await result;
      }

      if (result !== false) {
        onDone();
      }
    } catch (error) {
      if (onError) {
        onError(error);
      } else {
        console.error(error);
      }
    } finally {
      isRunningRef.current = false;
      setIsRunning(false);
    }
  };

  return { isRunning, run };
};

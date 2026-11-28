import { useCallback, useEffect, useRef, useState } from 'react';

interface PageEvents {
  addEventListener?: (type: 'pagehide', listener: () => void) => void;
  removeEventListener?: (type: 'pagehide', listener: () => void) => void;
}

export interface UndoableAction {
  /** Unique per pending action, e.g. the id of the deleted item. */
  id: string;
  /** Does the irreversible work. Runs when the undo window closes. */
  commit: () => void | Promise<void>;
  /** Reverts the optimistic change. Runs on undo, and when `commit` fails. */
  rollback: () => void;
}

export interface UseUndoableActionOptions {
  onError?: (error: unknown) => void;
}

/**
 * Delays an irreversible action so it can be undone. Pair it with `UndoSnackbar`: apply the change
 * optimistically, call `trigger`, and wire `undo` and `expire` to the snackbar. A pending action is
 * committed before another starts, on unmount, and (best effort) when the page is hidden.
 *
 * @example
 * const { pending, trigger, undo, expire } = useUndoableAction({ onError: showError });
 * trigger({ id, commit: () => api.delete(id), rollback: () => restore(snapshot) });
 */
export const useUndoableAction = ({ onError }: UseUndoableActionOptions = {}) => {
  const [pending, setPending] = useState<UndoableAction | null>(null);
  const pendingRef = useRef<UndoableAction | null>(null);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  // Taking the action out of the ref first guarantees it is committed or rolled back only once.
  const take = useCallback(() => {
    const action = pendingRef.current;

    pendingRef.current = null;

    return action;
  }, []);

  const run = useCallback(async (action: UndoableAction) => {
    try {
      await action.commit();
    } catch (error) {
      action.rollback();
      onErrorRef.current?.(error);
    }
  }, []);

  const expire = useCallback(async () => {
    const action = take();

    setPending(null);

    if (action) {
      await run(action);
    }
  }, [take, run]);

  const trigger = useCallback(
    (action: UndoableAction) => {
      const previous = take();

      if (previous) {
        void run(previous);
      }

      pendingRef.current = action;
      setPending(action);
    },
    [take, run]
  );

  const undo = useCallback(() => {
    take()?.rollback();
    setPending(null);
  }, [take]);

  useEffect(() => {
    const flush = () => {
      const action = take();

      if (action) {
        void run(action);
      }
    };

    // React Native defines `window` but not its events; the native entry flushes on AppState.
    const target = (globalThis as { window?: PageEvents }).window;

    target?.addEventListener?.('pagehide', flush);

    return () => {
      target?.removeEventListener?.('pagehide', flush);
      flush();
    };
  }, [take, run]);

  return { pending, trigger, undo, expire };
};

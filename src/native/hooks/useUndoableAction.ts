import { useEffect } from 'react';
import { AppState } from 'react-native';

import {
  useUndoableAction as useCoreUndoableAction,
  type UseUndoableActionOptions,
} from '../../core/hooks/useUndoableAction';

/**
 * Delays an irreversible action so it can be undone. Pair it with `UndoSnackbar`. A pending action
 * is committed before another starts, on unmount, and when the app goes to the background.
 *
 * @example
 * const { pending, trigger, undo, expire } = useUndoableAction({ onError: showError });
 */
export const useUndoableAction = (options?: UseUndoableActionOptions) => {
  const action = useCoreUndoableAction(options);
  const { expire } = action;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') {
        void expire();
      }
    });

    return () => subscription?.remove();
  }, [expire]);

  return action;
};

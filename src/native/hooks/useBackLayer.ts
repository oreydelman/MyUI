import { useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

import { getAppBackStack } from '../../core/hooks/backStack';

const stackForWeb = () => (Platform.OS === 'web' ? getAppBackStack() : null);

interface BackLayerOptions {
  /**
   * Also take the Android hardware Back on native. Off for views in a React Native `Modal`, whose
   * `onRequestClose` already gets it.
   */
  native?: boolean;
}

/**
 * While `active`, the phone's Back calls `back` instead of leaving the page: closing a menu, sheet,
 * dialog or expanded row, or going to the previous step of a form. Layers stack, so one press
 * undoes only the newest. On the web, browsers other than Android's keep one extra history entry
 * while anything is open; leave the page with `leaveBackLayers` so that entry goes first.
 *
 * @example
 * useBackLayer(step > 1, () => setStep(step - 1));
 */
export const useBackLayer = (
  active: boolean,
  back: () => void,
  { native = true }: BackLayerOptions = {}
) => {
  const latest = useRef(back);

  useEffect(() => {
    latest.current = back;
  });

  useEffect(() => {
    if (!active) {
      return;
    }

    if (Platform.OS !== 'web') {
      if (!native) {
        return;
      }
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        latest.current();

        return true;
      });

      return () => sub.remove();
    }
    const stack = stackForWeb();

    if (!stack) {
      return;
    }
    const layer = { back: () => latest.current() };
    stack.add(layer);

    return () => stack.remove(layer);
  }, [active, native]);
};

/**
 * Leaves the page from the app (a close button, saving and opening what was saved) while layers
 * may be open. On the web it first removes the extra history entry, so the navigation in `then`
 * starts from the page's own entry.
 *
 * @example
 * leaveBackLayers(() => router.replace(`/items/${id}`));
 */
export const leaveBackLayers = (then: () => void) => {
  const stack = stackForWeb();

  if (stack) {
    stack.leave(then);
  } else {
    then();
  }
};

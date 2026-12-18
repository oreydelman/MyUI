/**
 * The phone's Back button on the web (Chrome on Android), for things open inside one page: a
 * menu, a sheet, a dialog, an expanded row, the next step of a form. Back closes the top one
 * instead of leaving the page.
 *
 * The browser only tells a page about Back after it has gone back, so while anything is open the
 * page keeps one extra history entry on top, a copy of its own (the guard). Back removes the copy,
 * the top layer closes, and the copy goes back while more is open. One stack serves the whole app,
 * so one press closes only one layer.
 *
 * Kept free of React Native so the browser behaviour can be tested on its own.
 */

export interface BackLayer {
  back: () => void;
}

const GUARD = 'myuiBackGuard';
/** Lets a navigation that starts with a close (a menu item that opens a page) run first. */
const CLEANUP_DELAY_MS = 60;

interface HistoryState {
  id?: unknown;
  [GUARD]?: boolean;
}

/** The parts of the browser window the stack uses (the native build has no DOM types). */
export interface BackWindow {
  history: {
    state: unknown;
    length: number;
    back: () => void;
    pushState: (state: unknown, unused: string, url?: string) => void;
  };
  location: { href: string };
  addEventListener: (type: 'popstate', listener: () => void) => void;
  removeEventListener: (type: 'popstate', listener: () => void) => void;
}

export const createBackStack = (win: BackWindow) => {
  const layers: BackLayer[] = [];
  // Pops that the stack caused itself, and what to run after them.
  let skip = 0;
  let afterSkip: (() => void) | null = null;
  // The page the guard copies, and whether the guard is still the current entry.
  let guardFor: unknown;
  let onGuardNow = false;
  let cleanup: ReturnType<typeof setTimeout> | undefined;

  const state = () => (win.history.state ?? {}) as HistoryState;
  const isGuard = () => state()[GUARD] === true;

  const pushGuard = () => {
    if (layers.length === 0 || isGuard()) {
      return;
    }
    guardFor = state().id;
    win.history.pushState({ ...state(), [GUARD]: true }, '', win.location.href);
    onGuardNow = true;
  };

  const goBackQuietly = (then: (() => void) | null = null) => {
    skip += 1;
    afterSkip = then;
    onGuardNow = false;
    win.history.back();
  };

  const onPop = () => {
    if (skip > 0) {
      skip -= 1;

      if (skip === 0 && afterSkip) {
        const then = afterSkip;
        afterSkip = null;
        then();
      }

      return;
    }

    if (isGuard()) {
      // Back from a page opened on top of the guard: whatever was open here has closed.
      if (layers.length === 0) {
        goBackQuietly();
      } else {
        onGuardNow = true;
      }

      return;
    }

    const fromGuard = onGuardNow && state().id === guardFor;
    onGuardNow = false;

    if (!fromGuard) {
      return;
    }
    const top = layers[layers.length - 1];

    if (top) {
      top.back();
      // Another layer may still be open once the screen has updated.
      setTimeout(pushGuard, 0);

      return;
    }

    // A guard nothing needed any more: the press showed no change, so it leaves the page.
    win.history.back();
  };

  win.addEventListener('popstate', onPop);

  return {
    add: (layer: BackLayer) => {
      clearTimeout(cleanup);
      layers.push(layer);
      pushGuard();
    },
    remove: (layer: BackLayer) => {
      const index = layers.indexOf(layer);

      if (index > -1) {
        layers.splice(index, 1);
      }

      if (layers.length > 0) {
        return;
      }
      clearTimeout(cleanup);
      // Closed from the app: take the copy off, unless a navigation already moved on from it.
      cleanup = setTimeout(() => {
        if (layers.length === 0 && isGuard() && onGuardNow) {
          goBackQuietly();
        }
      }, CLEANUP_DELAY_MS);
    },
    /** Leaves the page from the app: drops every layer and the guard first, then runs `then`. */
    leave: (then: () => void) => {
      layers.length = 0;
      clearTimeout(cleanup);

      if (isGuard() && onGuardNow) {
        goBackQuietly(then);
      } else {
        then();
      }
    },
    dispose: () => {
      clearTimeout(cleanup);
      win.removeEventListener('popstate', onPop);
    },
  };
};

export type BackStack = ReturnType<typeof createBackStack>;

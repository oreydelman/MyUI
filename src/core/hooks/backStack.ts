/**
 * The phone's Back button on the web, for things open inside one page: a menu, a sheet, a dialog,
 * an expanded row, the next step of a form. Back closes the top one instead of leaving the page.
 *
 * Android browsers hand Back to the page first when it holds a `CloseWatcher`, so each layer gets
 * one and the history stays untouched.
 *
 * Other browsers only tell a page about Back after going back, so there the page keeps one extra
 * history entry on top while anything is open, a copy of its own (the guard). Back removes the copy,
 * the top layer closes, and the copy goes back while more is open.
 *
 * One stack serves the whole app, so one press closes only one layer. Kept free of React and of DOM
 * types, because both platforms use it.
 */

export interface BackLayer {
  back: () => void;
}

const GUARD = 'myuiBackGuard';
/** Lets a navigation that starts with a close (a menu item that opens a page) run first. */
const CLEANUP_DELAY_MS = 60;

/** `id` is Expo Router's name for an entry, `key` is React Router's. */
interface HistoryState {
  id?: unknown;
  key?: unknown;
  [GUARD]?: boolean;
}

interface CloseWatcherLike {
  onclose: (() => void) | null;
  destroy: () => void;
}

interface EscapeEvent {
  key?: string;
  preventDefault: () => void;
}

/** The parts of the browser window the stack uses (the native build has no DOM types). */
export interface BackWindow {
  history: {
    state: unknown;
    length: number;
    back: () => void;
    pushState: (state: unknown, unused: string, url?: string) => void;
    replaceState: (state: unknown, unused: string, url?: string) => void;
  };
  location: { href: string };
  navigator: { userAgent: string };
  CloseWatcher?: new () => CloseWatcherLike;
  addEventListener: (
    type: 'popstate' | 'keydown',
    listener: (event: EscapeEvent) => void,
    capture?: boolean
  ) => void;
  removeEventListener: (
    type: 'popstate' | 'keydown',
    listener: (event: EscapeEvent) => void,
    capture?: boolean
  ) => void;
}

export interface BackStack {
  add: (layer: BackLayer) => void;
  remove: (layer: BackLayer) => void;
  /** Leaves the page from the app: drops every layer first, then runs `then`. */
  leave: (then: () => void) => void;
  dispose: () => void;
}

const createCloseWatcherStack = (
  win: BackWindow,
  Watcher: NonNullable<BackWindow['CloseWatcher']>
): BackStack => {
  const watchers = new Map<BackLayer, CloseWatcherLike>();

  const watch = (layer: BackLayer) => {
    const watcher = new Watcher();
    watcher.onclose = () => {
      layer.back();
      // A watcher works once. A form that went back one step still needs the next press.
      setTimeout(() => {
        if (watchers.get(layer) === watcher) {
          watch(layer);
        }
      }, 0);
    };
    watchers.set(layer, watcher);
  };

  const remove = (layer: BackLayer) => {
    watchers.get(layer)?.destroy();
    watchers.delete(layer);
  };

  // Escape also reaches the watchers, after the open dialog has already closed on it by itself. The
  // press would then close the layer under it too.
  const keepEscapeForTheView = (event: EscapeEvent) => {
    if (event.key === 'Escape' && watchers.size > 0) {
      event.preventDefault();
    }
  };

  win.addEventListener('keydown', keepEscapeForTheView, true);

  return {
    add: watch,
    remove,
    leave: then => {
      [...watchers.keys()].forEach(remove);
      then();
    },
    dispose: () => {
      [...watchers.keys()].forEach(remove);
      win.removeEventListener('keydown', keepEscapeForTheView, true);
    },
  };
};

const createHistoryStack = (win: BackWindow): BackStack => {
  const layers: BackLayer[] = [];
  // Pops that the stack caused itself, and what to run after them.
  let skip = 0;
  let afterSkip: (() => void) | null = null;
  // The page the guard copies, and whether the guard is still the current entry.
  let guardFor: unknown;
  let onGuardNow = false;
  let cleanup: ReturnType<typeof setTimeout> | undefined;
  // What the app replaced the guard with while something was open (a filter kept in the address).
  let replaced: { state: unknown; url: string } | null = null;
  let pageUnderGuard: unknown;

  const state = () => (win.history.state ?? {}) as HistoryState;
  const isGuard = () => state()[GUARD] === true;
  const entryId = (entry = state()) => entry.id ?? entry.key;

  const ownReplace = Object.getOwnPropertyDescriptor(win.history, 'replaceState');
  const replaceState = win.history.replaceState.bind(win.history);

  // A replace belongs to the page, so it is kept for the page's own entry under the guard.
  win.history.replaceState = (next, unused, url) => {
    if (!onGuardNow || !isGuard()) {
      replaceState(next, unused, url);

      return;
    }
    // Routers often spread the current state into the new one, and the mark must not reach the page.
    const page = { ...(next as HistoryState | null) };
    delete page[GUARD];
    replaceState({ ...page, [GUARD]: true }, unused, url);
    replaced = { state: page, url: win.location.href };
    guardFor = entryId(page);
  };

  const applyReplacedToPage = () => {
    if (!replaced || isGuard() || entryId() !== pageUnderGuard) {
      return;
    }
    replaceState(replaced.state, '', replaced.url);
    replaced = null;
  };

  const pushGuard = () => {
    if (layers.length === 0) {
      return;
    }
    guardFor = entryId();

    // Still there after a reload with something open.
    if (isGuard()) {
      onGuardNow = true;

      return;
    }
    pageUnderGuard = guardFor;
    replaced = null;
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
    applyReplacedToPage();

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

    const fromGuard = onGuardNow && entryId() === guardFor;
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

  // Capture, so a router reads the address only after the page's entry is up to date.
  win.addEventListener('popstate', onPop, true);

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
      win.removeEventListener('popstate', onPop, true);

      if (ownReplace) {
        Object.defineProperty(win.history, 'replaceState', ownReplace);
      } else {
        delete (win.history as Partial<BackWindow['history']>).replaceState;
      }
    },
  };
};

// Only Android sends its Back to a `CloseWatcher`; elsewhere Back is a move through history.
export const createBackStack = (win: BackWindow): BackStack =>
  win.CloseWatcher && /Android/i.test(win.navigator.userAgent)
    ? createCloseWatcherStack(win, win.CloseWatcher)
    : createHistoryStack(win);

let appStack: BackStack | null = null;

/** The one stack of the app in this browser, or null where there is none (server, native). */
export const getAppBackStack = (): BackStack | null => {
  const win = (globalThis as { window?: BackWindow }).window;

  if (!win?.history) {
    return null;
  }
  appStack ??= createBackStack(win);

  return appStack;
};

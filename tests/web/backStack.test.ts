import { afterEach, describe, expect, it, vi } from 'vitest';

import { type BackStack, createBackStack } from '../../src/core/hooks/backStack';

/** jsdom moves through history after a task, like a browser. */
const settle = () => new Promise(resolve => setTimeout(resolve, 80));

const pressBack = async () => {
  window.history.back();
  await settle();
};

describe('createBackStack', () => {
  let stack: BackStack;

  const start = () => {
    window.history.replaceState({ id: 'page' }, '', '/page');
    stack = createBackStack(window);
  };

  afterEach(() => stack.dispose());

  it('closes the top layer on Back and stays on the page', async () => {
    start();
    const length = window.history.length;
    // Closing takes the layer off, as the hook does once the view has closed.
    const layer = { back: vi.fn(() => stack.remove(layer)) };
    const back = layer.back;
    stack.add(layer);

    expect(window.history.length).toBe(length + 1);
    expect(window.history.state).toMatchObject({ id: 'page', myuiBackGuard: true });

    await pressBack();

    expect(back).toHaveBeenCalledTimes(1);
    expect(window.history.state).toEqual({ id: 'page' });
  });

  it('closes one layer per press, newest first', async () => {
    start();
    const step = vi.fn();
    const menu = { back: vi.fn() };
    stack.add({ back: step });
    stack.add(menu);

    await pressBack();
    expect(menu.back).toHaveBeenCalledTimes(1);
    expect(step).not.toHaveBeenCalled();
    stack.remove(menu);

    // The guard comes back for the layer still open.
    await settle();
    expect(window.history.state).toMatchObject({ myuiBackGuard: true });

    await pressBack();
    expect(step).toHaveBeenCalledTimes(1);
  });

  it('takes the guard off when the app closes the last layer', async () => {
    start();
    const layer = { back: vi.fn() };
    stack.add(layer);
    stack.remove(layer);
    await settle();

    expect(window.history.state).toEqual({ id: 'page' });
    expect(layer.back).not.toHaveBeenCalled();
  });

  it('leaves from the page entry, so the navigation that follows starts there', async () => {
    start();
    stack.add({ back: vi.fn() });
    const then = vi.fn(() => window.history.state);

    stack.leave(then);
    await settle();

    expect(then).toHaveBeenCalledTimes(1);
    expect(then.mock.results[0]?.value).toEqual({ id: 'page' });
  });

  it('skips a guard left under a page that was opened from it', async () => {
    start();
    const layer = { back: vi.fn() };
    stack.add(layer);
    // A menu item closes the menu and opens another page at once.
    stack.remove(layer);
    window.history.pushState({ id: 'other' }, '', '/other');
    await settle();
    expect(window.history.state).toEqual({ id: 'other' });

    await pressBack();
    await settle();

    expect(window.history.state).toEqual({ id: 'page' });
    expect(layer.back).not.toHaveBeenCalled();
  });

  it('keeps an address the app replaced while something was open', async () => {
    start();
    const layer = { back: vi.fn(() => stack.remove(layer)) };
    stack.add(layer);
    window.history.replaceState({ ...window.history.state, id: 'filtered' }, '', '/page?filter=1');

    await pressBack();

    expect(layer.back).toHaveBeenCalledTimes(1);
    expect(window.history.state).toEqual({ id: 'filtered' });
    expect(window.location.search).toBe('?filter=1');
  });

  it('closes a view opened after a reload that left the extra entry behind', async () => {
    window.history.replaceState({ id: 'page' }, '', '/page');
    window.history.pushState({ id: 'page', myuiBackGuard: true }, '');
    stack = createBackStack(window);
    const layer = { back: vi.fn(() => stack.remove(layer)) };
    stack.add(layer);

    await pressBack();

    expect(layer.back).toHaveBeenCalledTimes(1);
    expect(window.history.state).toEqual({ id: 'page' });
  });
});

describe('createBackStack on Android', () => {
  const open: FakeWatcher[] = [];

  class FakeWatcher {
    onclose: (() => void) | null = null;

    constructor() {
      open.push(this);
    }

    destroy() {
      const index = open.indexOf(this);

      if (index > -1) {
        open.splice(index, 1);
      }
    }
  }

  const pressAndroidBack = async () => {
    const watcher = open.pop();
    watcher?.onclose?.();
    await settle();

    return Boolean(watcher);
  };

  it('closes one layer per press without touching history, then lets Back leave', async () => {
    const stack = createBackStack(
      Object.assign(Object.create(window) as Window, {
        history: window.history,
        location: window.location,
        navigator: { userAgent: 'Mozilla/5.0 (Linux; Android 16) Chrome/150' },
        addEventListener: () => {},
        removeEventListener: () => {},
        CloseWatcher: FakeWatcher,
      })
    );
    const length = window.history.length;
    let step = 3;
    const sheet = { back: vi.fn(() => stack.remove(sheet)) };
    const form = {
      back: () => {
        step -= 1;

        if (step === 1) {
          stack.remove(form);
        }
      },
    };
    stack.add(sheet);
    stack.add(form);

    await pressAndroidBack();
    expect(step).toBe(2);
    await pressAndroidBack();
    expect(step).toBe(1);
    expect(sheet.back).not.toHaveBeenCalled();
    await pressAndroidBack();
    expect(sheet.back).toHaveBeenCalledTimes(1);

    expect(await pressAndroidBack()).toBe(false);
    expect(window.history.length).toBe(length);
    stack.dispose();
  });
});

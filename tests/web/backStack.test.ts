import { afterEach, describe, expect, it, vi } from 'vitest';

import { type BackStack, createBackStack } from '../../src/native/hooks/backStack';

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
});

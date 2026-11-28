import { act, renderHook } from '@testing-library/react';

import {
  useDebouncedValue,
  useIsMobile,
  useIsSmallScreen,
  useMinLoadingDuration,
  useOpen,
  useUndoableAction,
} from '../../src/web/hooks';
import { setViewport } from './utils';

describe('hooks', () => {
  it('useOpen toggles with stable callbacks', () => {
    const { result } = renderHook(() => useOpen());
    const [, open, close] = result.current;

    act(() => open());
    expect(result.current[0]).toBe(true);
    expect(result.current[1]).toBe(open);

    act(() => close());
    expect(result.current[0]).toBe(false);
  });

  it('breakpoint hooks follow the viewport', () => {
    setViewport(700);

    expect(renderHook(() => useIsSmallScreen()).result.current).toBe(true);
    expect(renderHook(() => useIsMobile()).result.current).toBe(false);
  });

  it('useDebouncedValue and useMinLoadingDuration wait', () => {
    vi.useFakeTimers();

    const debounced = renderHook(({ value }) => useDebouncedValue(value, 100), {
      initialProps: { value: 'a' },
    });
    const loading = renderHook(() => useMinLoadingDuration(false, 100));

    debounced.rerender({ value: 'b' });
    expect(debounced.result.current).toBe('a');
    expect(loading.result.current).toBe(true);

    act(() => vi.advanceTimersByTime(100));
    expect(debounced.result.current).toBe('b');
    expect(loading.result.current).toBe(false);

    vi.useRealTimers();
  });

  describe('useUndoableAction', () => {
    const action = (id: string) => ({ id, commit: vi.fn(), rollback: vi.fn() });

    it('rolls back on undo and never commits', () => {
      const item = action('1');
      const { result, unmount } = renderHook(() => useUndoableAction());

      act(() => result.current.trigger(item));
      act(() => result.current.undo());
      unmount();

      expect(item.rollback).toHaveBeenCalledOnce();
      expect(item.commit).not.toHaveBeenCalled();
    });

    it('commits once when the window expires', async () => {
      const item = action('1');
      const { result } = renderHook(() => useUndoableAction());

      act(() => result.current.trigger(item));
      await act(() => result.current.expire());
      await act(() => result.current.expire());

      expect(item.commit).toHaveBeenCalledOnce();
      expect(result.current.pending).toBeNull();
    });

    it('flushes the previous action and the last one on unmount', () => {
      const first = action('1');
      const second = action('2');
      const { result, unmount } = renderHook(() => useUndoableAction());

      act(() => result.current.trigger(first));
      act(() => result.current.trigger(second));
      expect(first.commit).toHaveBeenCalledOnce();

      unmount();
      expect(second.commit).toHaveBeenCalledOnce();
    });

    it('rolls back and reports a failed commit', async () => {
      const onError = vi.fn();
      const item = { ...action('1'), commit: vi.fn().mockRejectedValue(new Error('no')) };
      const { result } = renderHook(() => useUndoableAction({ onError }));

      act(() => result.current.trigger(item));
      await act(() => result.current.expire());

      expect(item.rollback).toHaveBeenCalledOnce();
      expect(onError).toHaveBeenCalledOnce();
    });
  });
});

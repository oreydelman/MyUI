import { useCallback, useEffect, useRef } from 'react';

const FIRST_REPEAT_DELAY = 400;
const START_INTERVAL = 150;
const FASTEST_INTERVAL = 30;
const SPEED_UP = 0.85;

/**
 * Runs an action once on press, then, while held, again and again, slow at first and faster up
 * to a top speed, as steppers do.
 *
 * @example
 * const { start, stop } = usePressRepeat();
 * <button onPointerDown={() => start(increase)} onPointerUp={stop} />
 */
export const usePressRepeat = () => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const start = useCallback(
    (action: () => void) => {
      stop();
      action();

      const repeat = (interval: number) => {
        timer.current = setTimeout(() => {
          action();
          repeat(Math.max(FASTEST_INTERVAL, interval * SPEED_UP));
        }, interval);
      };

      timer.current = setTimeout(() => {
        action();
        repeat(START_INTERVAL);
      }, FIRST_REPEAT_DELAY);
    },
    [stop]
  );

  useEffect(() => stop, [stop]);

  return { start, stop };
};

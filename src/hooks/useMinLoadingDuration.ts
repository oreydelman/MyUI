import { useEffect, useState } from 'react';

/**
 * Keeps a loading state on for at least `minMs`, so a loading screen doesn't flash.
 *
 * @example
 * const showLoader = useMinLoadingDuration(isBooting, 800);
 */
export const useMinLoadingDuration = (isLoading: boolean, minMs: number, enabled = true) => {
  const [hasElapsed, setHasElapsed] = useState(false);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const timer = setTimeout(() => setHasElapsed(true), minMs);

    return () => clearTimeout(timer);
  }, [minMs, enabled]);

  return isLoading || (enabled && !hasElapsed);
};

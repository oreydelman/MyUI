import { useLayoutEffect, useRef, useState } from 'react';

/** Put this attribute on the rows that `useFittingRowCount` should measure. */
export const FIT_ROW_ATTRIBUTE = 'data-fit-row';

export interface UseFittingRowCountOptions {
  isEnabled: boolean;
  fallbackCount: number;
  minCount: number;
  maxCount: number;
  rowGap: number;
  /** Pass the number of rows currently rendered so the hook re-measures when it changes. */
  renderedRowCount: number;
}

/**
 * Counts how many whole rows fit in a container by measuring a real row, so no height is
 * hard-coded. Needs at least one rendered row marked with `FIT_ROW_ATTRIBUTE`.
 *
 * @example
 * const { containerRef, count } = useFittingRowCount({ isEnabled: true, fallbackCount: 5,
 *   minCount: 3, maxCount: 10, rowGap: 8, renderedRowCount: rows.length });
 */
export const useFittingRowCount = ({
  isEnabled,
  fallbackCount,
  minCount,
  maxCount,
  rowGap,
  renderedRowCount,
}: UseFittingRowCountOptions) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fittingCount, setFittingCount] = useState(fallbackCount);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!isEnabled || !container) {
      return undefined;
    }

    const updateFittingCount = () => {
      const firstRow = container.querySelector<HTMLElement>(`[${FIT_ROW_ATTRIBUTE}]`);

      if (!firstRow) {
        return;
      }

      const rowHeight = firstRow.getBoundingClientRect().height;
      const rowsThatFit = Math.floor((container.clientHeight + rowGap) / (rowHeight + rowGap));

      setFittingCount(Math.min(Math.max(rowsThatFit, minCount), maxCount));
    };

    updateFittingCount();

    const observer = new ResizeObserver(updateFittingCount);

    observer.observe(container);

    return () => observer.disconnect();
  }, [isEnabled, minCount, maxCount, rowGap, renderedRowCount]);

  return { containerRef, count: isEnabled ? fittingCount : fallbackCount };
};

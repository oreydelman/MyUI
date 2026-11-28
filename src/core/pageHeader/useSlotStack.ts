import { useCallback, useEffect, useId, useMemo, useState } from 'react';

export interface SlotWriter<T> {
  set: (id: string, value: T) => void;
  remove: (id: string) => void;
}

/**
 * One shell slot shared by every mounted screen. The latest to register wins, and when it leaves,
 * the one below shows again: stacked navigators keep earlier screens mounted.
 */
export const useSlotStack = <T>(empty: T): [T, SlotWriter<T>] => {
  const [entries, setEntries] = useState<{ id: string; value: T }[]>([]);

  const set = useCallback((id: string, value: T) => {
    setEntries(previous =>
      previous.some(entry => entry.id === id)
        ? previous.map(entry => (entry.id === id ? { id, value } : entry))
        : [...previous, { id, value }]
    );
  }, []);

  const remove = useCallback((id: string) => {
    setEntries(previous => previous.filter(entry => entry.id !== id));
  }, []);

  const writer = useMemo(() => ({ set, remove }), [set, remove]);
  const top = entries[entries.length - 1];

  return [top ? top.value : empty, writer];
};

/** Keeps `value` in a slot for as long as the calling component is mounted. */
export const useSlotValue = <T>({ set, remove }: SlotWriter<T>, value: T) => {
  const id = useId();

  // An update keeps the entry's place, so a screen underneath can't jump to the top.
  useEffect(() => {
    set(id, value);
  }, [id, value, set]);

  useEffect(() => () => remove(id), [id, remove]);
};

import type { ReactNode } from 'react';

export interface MultiSelectItem {
  id: string;
  label?: string;
  /** Rich row, shown instead of `label`. */
  content?: ReactNode;
  subheaderLabel?: string;
  isDivider?: boolean;
}

export interface MultiSelectGroup {
  label: string;
  items: MultiSelectItem[];
}

/**
 * Flattens groups into `MultiSelectChip` items with headers and dividers, skipping empty groups.
 *
 * @example
 * const items = buildGroupedItems([{ label: 'Rooms', items: rooms }]);
 */
export const buildGroupedItems = (groups: MultiSelectGroup[]): MultiSelectItem[] =>
  groups
    .filter(group => group.items.length > 0)
    .flatMap((group, index) => [
      ...(index > 0 ? [{ id: `divider-${index}`, isDivider: true }] : []),
      { id: `header-${index}`, subheaderLabel: group.label },
      ...group.items,
    ]);

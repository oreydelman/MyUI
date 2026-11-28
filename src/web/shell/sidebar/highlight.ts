import type { NavItem, NavSection } from '../navigation';

export const LIST_PADDING = 8;

// Heights are fixed so the sliding highlight can add up everything above the active row.
export const ROW_METRICS = {
  desktop: { height: 40, gap: 2, headerHeight: 28 },
  drawer: { height: 44, gap: 4, headerHeight: 36 },
} as const;

export const DIVIDER_HEIGHT = 9;

export type SidebarVariant = keyof typeof ROW_METRICS;

interface ActiveRowTopParams {
  sections: NavSection[];
  variant: SidebarVariant;
  expanded: boolean;
  isSectionOpen: (section: NavSection) => boolean;
  activeItem: NavItem | undefined;
}

/** Offset of the active row from the top of the list, or `null` when no visible row is active. */
export const getActiveRowTop = ({
  sections,
  variant,
  expanded,
  isSectionOpen,
  activeItem,
}: ActiveRowTopParams): number | null => {
  const { height, gap, headerHeight } = ROW_METRICS[variant];
  const rowPitch = height + gap * 2;
  let top = LIST_PADDING;

  for (const [index, section] of sections.entries()) {
    if (!expanded && index > 0) {
      top += DIVIDER_HEIGHT;
    }

    if (expanded && section.title) {
      const isToggleRow = variant === 'desktop' && section.icon !== undefined;

      top += isToggleRow ? rowPitch : headerHeight;
    }

    if (!isSectionOpen(section)) {
      continue;
    }

    const activeIndex = activeItem ? section.items.indexOf(activeItem) : -1;

    if (activeIndex >= 0) {
      return top + activeIndex * rowPitch + gap;
    }

    top += section.items.length * rowPitch;
  }

  return null;
};

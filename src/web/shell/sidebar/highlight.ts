import { isCollapsibleSection, type NavItem, type NavSection } from '../navigation';

export const LIST_PADDING = 8;

// Heights are fixed so the sliding highlight can add up everything above the active row.
export const ROW_METRICS = {
  desktop: { height: 40, gap: 2, headerHeight: 28, titleToggleHeight: 36 },
  drawer: { height: 44, gap: 4, headerHeight: 36, titleToggleHeight: 36 },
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

const getHeaderHeight = (section: NavSection, variant: SidebarVariant) => {
  const { height, gap, headerHeight, titleToggleHeight } = ROW_METRICS[variant];

  if (variant === 'drawer' || !isCollapsibleSection(section)) {
    return headerHeight;
  }

  return section.icon ? height + gap * 2 : titleToggleHeight;
};

/** Offset of the active row from the top of the list, or `null` when no visible row is active. */
export const getActiveRowTop = ({
  sections,
  variant,
  expanded,
  isSectionOpen,
  activeItem,
}: ActiveRowTopParams): number | null => {
  const { height, gap } = ROW_METRICS[variant];
  const rowPitch = height + gap * 2;
  let top = LIST_PADDING;

  for (const [index, section] of sections.entries()) {
    if (!expanded && index > 0) {
      top += DIVIDER_HEIGHT;
    }

    if (expanded && section.title) {
      top += getHeaderHeight(section, variant);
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

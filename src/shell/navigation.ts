import type { SvgIconComponent } from '@mui/icons-material';

export interface NavItem {
  /** Already translated. */
  title: string;
  icon: SvgIconComponent;
  route: string;
  /** Hidden when empty or `0`. */
  badge?: string | number;
  /** Highlight the item for every path under this one. Defaults to `route`. */
  matchPrefix?: string;
}

export interface NavSection {
  id: string;
  /** Untitled sections are plain lists. */
  title?: string;
  /**
   * On the desktop sidebar, a titled section with an icon is a collapsible group; without one the
   * title is a static header.
   */
  icon?: SvgIconComponent;
  items: NavItem[];
}

/** True when `pathname` is the item's route or nested under it. */
export const isNavItemActive = (item: NavItem, pathname: string) => {
  const prefix = item.matchPrefix ?? item.route;

  return pathname === prefix || pathname.startsWith(`${prefix.replace(/\/$/, '')}/`);
};

/** The one item to highlight: the active item with the most specific prefix. */
export const findActiveItem = (items: NavItem[], pathname: string): NavItem | undefined =>
  items
    .filter(item => isNavItemActive(item, pathname))
    .sort((a, b) => (b.matchPrefix ?? b.route).length - (a.matchPrefix ?? a.route).length)[0];

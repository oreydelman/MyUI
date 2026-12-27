export interface NavItemBase<TIcon> {
  /** Already translated. */
  title: string;
  icon: TIcon;
  route: string;
  /** Hidden when empty or `0`. */
  badge?: string | number;
  /** Highlight the item for every path under this one. Defaults to `route`. */
  matchPrefix?: string;
}

type RoutedItem = Pick<NavItemBase<unknown>, 'route' | 'matchPrefix'>;

/** True when `pathname` is the item's route or nested under it. */
export const isNavItemActive = (item: RoutedItem, pathname: string) => {
  const prefix = item.matchPrefix ?? item.route;

  return pathname === prefix || pathname.startsWith(`${prefix.replace(/\/$/, '')}/`);
};

/** The one item to highlight: the active item with the most specific prefix. */
export const findActiveItem = <TItem extends RoutedItem>(
  items: TItem[],
  pathname: string
): TItem | undefined =>
  items
    .filter(item => isNavItemActive(item, pathname))
    .sort((a, b) => (b.matchPrefix ?? b.route).length - (a.matchPrefix ?? a.route).length)[0];

interface SectionHeaderConfig {
  title?: string;
  icon?: unknown;
  collapsible?: boolean;
}

/** True when the wide sidebar gives the section a header that opens and closes it. */
export const isCollapsibleSection = ({ title, icon, collapsible }: SectionHeaderConfig) =>
  Boolean(title && (icon || collapsible));

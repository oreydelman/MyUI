import { findActiveItem, type NavItemBase } from '../../core/navigation';
import type { IconSource } from '../primitives/Icon';

export interface NavItem extends NavItemBase<IconSource> {
  /** Drawn instead of `icon` while the item is active, e.g. the filled variant. */
  activeIcon?: IconSource;
}

export interface NavSection {
  id: string;
  /** Untitled sections are plain lists. */
  title?: string;
  /**
   * On the wide side panel, a titled section with an icon is a collapsible group whose header looks
   * like a row; without one the title is a small header.
   */
  icon?: IconSource;
  /**
   * On the wide side panel, the small header of a titled section opens and closes it. In the drawer
   * every titled section does.
   */
  collapsible?: boolean;
  /** Sits at the bottom of the list, after every other section. */
  pinned?: boolean;
  items: NavItem[];
}

export interface AppNavigation {
  /** The wide side panel. */
  sidebar: NavSection[];
  /** The phone drawer. Defaults to `sidebar`; pass `[]` for no drawer. */
  drawer?: NavSection[];
  /** The phone bottom bar, two to five items. */
  bottom: NavItem[];
}

// "/" prefixes every path, so a home item at the root would stay lit on any screen that this
// particular list has no item for. It only matches itself.
export const findShellItem = (items: NavItem[], pathname: string) =>
  findActiveItem(
    items.filter(item => (item.matchPrefix ?? item.route) !== '/' || pathname === '/'),
    pathname
  );

export const getItemIcon = (item: NavItem, isActive: boolean) =>
  isActive ? (item.activeIcon ?? item.icon) : item.icon;

export const getItemAccessibilityLabel = ({ title, badge }: NavItem) =>
  badge ? `${title}, ${badge}` : title;

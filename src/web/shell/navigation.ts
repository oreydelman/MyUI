import type { SvgIconComponent } from '@mui/icons-material';

import type { NavItemBase } from '../../core/navigation';

export { findActiveItem, isCollapsibleSection, isNavItemActive } from '../../core/navigation';

export type NavItem = NavItemBase<SvgIconComponent>;

export interface NavSection {
  id: string;
  /** Untitled sections are plain lists. */
  title?: string;
  /**
   * On the desktop sidebar, a titled section with an icon is a collapsible group whose header looks
   * like a row; without one the title is a small header.
   */
  icon?: SvgIconComponent;
  /**
   * On the desktop sidebar, the small header of a titled section opens and closes it. In the drawer
   * every titled section does.
   */
  collapsible?: boolean;
  items: NavItem[];
}

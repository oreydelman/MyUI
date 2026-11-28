import type { SvgIconComponent } from '@mui/icons-material';

import type { NavItemBase } from '../../core/navigation';

export { findActiveItem, isNavItemActive } from '../../core/navigation';

export type NavItem = NavItemBase<SvgIconComponent>;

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

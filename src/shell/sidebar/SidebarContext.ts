import { createContext, useContext } from 'react';

export interface SidebarContextValue {
  /** False only for the collapsed desktop sidebar. */
  expanded: boolean;
  /** True inside the swipeable drawer. */
  isDrawer: boolean;
  closeDrawer: () => void;
}

export const SidebarContext = createContext<SidebarContextValue>({
  expanded: true,
  isDrawer: false,
  closeDrawer: () => {},
});

/**
 * Lets content placed in the sidebar's slots react to the collapsed and drawer states.
 *
 * @example
 * const { expanded } = useSidebar();
 */
export const useSidebar = () => useContext(SidebarContext);

import { createContext, useContext } from 'react';

export interface SidebarContextValue {
  /** False only for the collapsed side panel. */
  expanded: boolean;
  /** True inside the drawer. */
  isDrawer: boolean;
  /** Does nothing outside the drawer. */
  closeDrawer: () => void;
}

export const SidebarContext = createContext<SidebarContextValue>({
  expanded: true,
  isDrawer: false,
  closeDrawer: () => {},
});

/**
 * Lets content placed in the side panel's slots react to the collapsed and drawer states.
 *
 * @example
 * const { expanded } = useSidebar();
 */
export const useSidebar = () => useContext(SidebarContext);

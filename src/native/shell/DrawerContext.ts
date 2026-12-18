import { createContext, useContext } from 'react';

export interface DrawerControls {
  /** False on wide screens, without drawer sections and outside an `AppShell`. */
  isAvailable: boolean;
  isOpen: boolean;
  /** Does nothing while the drawer is unavailable. */
  openDrawer: () => void;
  closeDrawer: () => void;
  /**
   * Lets a screen take the phone's edge swipe while it is shown, for a side sheet of its own.
   * Returns the release. Outside an `AppShell` it does nothing.
   */
  claimEdgeSwipe: (onOpen: () => void) => () => void;
}

export const DrawerContext = createContext<DrawerControls>({
  isAvailable: false,
  isOpen: false,
  openDrawer: () => {},
  closeDrawer: () => {},
  claimEdgeSwipe: () => () => {},
});

/**
 * Opens and closes the `AppShell` drawer from a screen.
 *
 * @example
 * const { isAvailable, openDrawer } = useDrawer();
 */
export const useDrawer = () => useContext(DrawerContext);

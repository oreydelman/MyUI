import { createContext, useContext } from 'react';

export interface DrawerControls {
  /** False on wide screens, without drawer sections and outside an `AppShell`. */
  isAvailable: boolean;
  isOpen: boolean;
  /** Does nothing while the drawer is unavailable. */
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const DrawerContext = createContext<DrawerControls>({
  isAvailable: false,
  isOpen: false,
  openDrawer: () => {},
  closeDrawer: () => {},
});

/**
 * Opens and closes the `AppShell` drawer from a screen.
 *
 * @example
 * const { isAvailable, openDrawer } = useDrawer();
 */
export const useDrawer = () => useContext(DrawerContext);

import { render } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import { Dimensions } from 'react-native';

import { AppThemeProvider } from '../../src/native/theme';

export const setViewport = (width: number, height = 800) => {
  const window = { width, height, scale: 1, fontScale: 1 };

  Dimensions.set({ window, screen: window });
};

const Wrapper = ({ children }: { children: ReactNode }) => (
  <AppThemeProvider>{children}</AppThemeProvider>
);

/** Renders inside the theme. Await it: rendering is asynchronous. */
export const renderNative = (ui: ReactElement) => render(ui, { wrapper: Wrapper });

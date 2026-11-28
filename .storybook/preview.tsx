import type { Preview } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';

import { MyUIProvider } from '../src/core/labels';
import { AppThemeProvider, type ColorMode } from '../src/web/theme';
import { brands } from './brands';

const preview: Preview = {
  globalTypes: {
    mode: {
      description: 'Color mode',
      toolbar: { title: 'Mode', icon: 'contrast', items: ['dark', 'light'], dynamicTitle: true },
    },
    direction: {
      description: 'Text direction',
      toolbar: { title: 'Direction', icon: 'transfer', items: ['ltr', 'rtl'], dynamicTitle: true },
    },
    brand: {
      description: 'Brand palette',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: ['lyra', 'forest'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { mode: 'dark', direction: 'ltr', brand: 'lyra' },
  decorators: [
    (Story, { globals, parameters }) => (
      <AppThemeProvider
        brand={brands[globals.brand as keyof typeof brands]}
        mode={globals.mode as ColorMode}
        direction={globals.direction as 'ltr' | 'rtl'}
      >
        <MyUIProvider>
          <MemoryRouter initialEntries={[(parameters.route as string) ?? '/home']}>
            <Story />
          </MemoryRouter>
        </MyUIProvider>
      </AppThemeProvider>
    ),
  ],
  parameters: { backgrounds: { disable: true } },
};

export default preview;

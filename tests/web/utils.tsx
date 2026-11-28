import { ThemeProvider } from '@mui/material/styles';
import { render } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { type FieldValues, FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { MemoryRouter } from 'react-router-dom';

import { createAppTheme, defaultBrand } from '../../src/web/theme';

interface RenderOptions {
  route?: string;
  direction?: 'ltr' | 'rtl';
}

export const renderUI = (ui: ReactElement, { route = '/', direction }: RenderOptions = {}) => {
  const theme = createAppTheme(defaultBrand, 'dark', { direction });

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    </ThemeProvider>
  );

  return render(ui, { wrapper: Wrapper });
};

export const renderInForm = (ui: ReactElement, defaultValues: FieldValues = {}) => {
  const form: { current?: UseFormReturn } = {};

  const Form = () => {
    const methods = useForm({ defaultValues, mode: 'all' });
    form.current = methods;

    return <FormProvider {...methods}>{ui}</FormProvider>;
  };

  return { ...renderUI(<Form />), form: () => form.current! };
};

/** jsdom has no layout, so media queries are answered from a pretend viewport width. */
export const setViewport = (width: number) => {
  window.matchMedia = (query: string) => {
    const min = /min-width:\s*([\d.]+)px/.exec(query);
    const max = /max-width:\s*([\d.]+)px/.exec(query);
    const matches =
      (min !== null || max !== null) &&
      (!min || width >= Number(min[1])) &&
      (!max || width <= Number(max[1]));

    return {
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    };
  };
};

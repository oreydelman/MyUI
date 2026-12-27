import Button from '@mui/material/Button';
import { alpha, useTheme } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MyUIProvider, useLabels } from '../../src/core/labels';
import {
  AppThemeProvider,
  createAppTheme,
  defaultBrand,
  pressStyles,
  useAppTheme,
} from '../../src/web/theme';
import { resolveThemeColor } from '../../src/web/utils/color';

describe('createAppTheme', () => {
  it('builds both modes from a brand', () => {
    const dark = createAppTheme(defaultBrand, 'dark');
    const light = createAppTheme(defaultBrand, 'light');

    expect(dark.palette.primary.main).toBe(defaultBrand.dark.primary.main);
    expect(light.palette.info.main).toBe(defaultBrand.light.info.main);
    expect(dark.palette.action.selected).toContain('0.12');
  });

  it('applies the direction font to every typography variant', () => {
    const theme = createAppTheme(defaultBrand, 'dark', {
      direction: 'rtl',
      fonts: { rtl: '"Rubik"' },
    });

    expect(theme.direction).toBe('rtl');
    expect(theme.typography.h6.fontFamily).toBe('"Rubik"');
    expect(theme.typography.body2.fontFamily).toBe('"Rubik"');
  });

  it('deep-merges theme options', () => {
    const theme = createAppTheme(defaultBrand, 'dark', {
      themeOptions: { shape: { borderRadius: 6 } },
    });

    expect(theme.shape.borderRadius).toBe(6);
    expect(theme.components?.MuiCard).toBeDefined();
  });

  it('answers a press without a ripple, and still shows keyboard focus', async () => {
    render(
      <AppThemeProvider>
        <Button>Save</Button>
      </AppThemeProvider>
    );
    await userEvent.tab();

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('Mui-focusVisible');
    expect(getComputedStyle(button).outline).toContain('solid');
    expect(button.querySelector('.MuiTouchRipple-root')).toBeNull();
  });

  it('shrinks a pressed button and tints a pressed row', () => {
    const theme = createAppTheme(defaultBrand, 'light');

    expect(pressStyles.control['&:active']).toMatchObject({ scale: '0.96', opacity: 1 });
    expect(Object.values(pressStyles.row(theme))[0]).toMatchObject({
      backgroundColor: alpha(theme.palette.primary.main, 0.16),
    });
  });

  it('resolves palette names, paths and raw colors', () => {
    const theme = createAppTheme(defaultBrand, 'dark');

    expect(resolveThemeColor(theme, 'success')).toBe(theme.palette.success.main);
    expect(resolveThemeColor(theme, 'text.secondary')).toBe(theme.palette.text.secondary);
    expect(resolveThemeColor(theme, 'rgb(1, 2, 3)')).toBe('rgb(1, 2, 3)');
  });
});

describe('AppThemeProvider', () => {
  const Probe = () => {
    const { toggleColorMode } = useAppTheme();
    const theme = useTheme();

    return <button onClick={toggleColorMode}>{theme.palette.mode}</button>;
  };

  it('toggles and persists the mode, and sets the document direction', async () => {
    render(
      <AppThemeProvider storageKey="test:mode" direction="rtl" lang="he">
        <Probe />
      </AppThemeProvider>
    );

    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('he');

    await userEvent.click(screen.getByRole('button', { name: 'dark' }));

    expect(screen.getByRole('button', { name: 'light' })).toBeInTheDocument();
    expect(window.localStorage.getItem('test:mode')).toBe('light');
  });

  it('restores the stored mode', () => {
    window.localStorage.setItem('test:mode', 'light');

    render(
      <AppThemeProvider storageKey="test:mode">
        <Probe />
      </AppThemeProvider>
    );

    expect(screen.getByRole('button', { name: 'light' })).toBeInTheDocument();
  });
});

describe('MyUIProvider', () => {
  const Probe = () => {
    const labels = useLabels();

    return (
      <span>
        {labels.cancel} {labels.retry}
      </span>
    );
  };

  it('overrides only the given labels', () => {
    render(
      <MyUIProvider labels={{ cancel: 'ביטול' }}>
        <Probe />
      </MyUIProvider>
    );

    expect(screen.getByText('ביטול Retry')).toBeInTheDocument();
  });
});

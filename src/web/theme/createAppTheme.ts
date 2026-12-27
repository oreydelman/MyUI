import { alpha, createTheme, type Theme, type ThemeOptions } from '@mui/material/styles';
import type {} from '@mui/x-date-pickers/themeAugmentation';

import { surfaces } from '../../core/theme/surfaces';
import type { BrandPalette, ColorMode } from './brand';
import { pressStyles, pressTransition } from './press';
import { duration, easing, floatingBorderColor, media, press, radius, sizes } from './tokens';

export interface ThemeFonts {
  /** Font stack used when the direction is left-to-right. */
  ltr?: string;
  /** Font stack used when the direction is right-to-left (for example Hebrew). */
  rtl?: string;
}

export interface CreateAppThemeOptions {
  direction?: 'ltr' | 'rtl';
  /** The package never loads fonts. Load them in the app, then name them here. */
  fonts?: ThemeFonts;
  /** Deep-merged over the generated theme. */
  themeOptions?: ThemeOptions;
}

const SYSTEM_FONTS = [
  '-apple-system',
  'BlinkMacSystemFont',
  '"Segoe UI"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
  '"Apple Color Emoji"',
  '"Segoe UI Emoji"',
  '"Segoe UI Symbol"',
];

export const defaultFonts: Required<ThemeFonts> = {
  ltr: ['"Nunito"', '"Inter"', ...SYSTEM_FONTS].join(','),
  rtl: ['"Heebo"', '"Inter"', ...SYSTEM_FONTS].join(','),
};

// Tooltips are dark in both modes.
const TOOLTIP_BG = 'rgba(12, 18, 28, 0.94)';
const TOOLTIP_TEXT = '#ffffff';
const TOOLTIP_BORDER = '1px solid rgba(148, 163, 184, 0.12)';
const FLOATING_BORDER = `1px solid ${floatingBorderColor}`;

const buttonTransition = [
  ...['background-color', 'border-color', 'color', 'box-shadow', 'transform'].map(
    property => `${property} ${duration.base}ms ${easing.standard}`
  ),
  pressTransition,
].join(', ');

const iconButtonTransition = [
  `background-color ${duration.fast}ms ${easing.standard}`,
  pressTransition,
].join(', ');

const buildComponents = (mode: ColorMode, paperColor: string): ThemeOptions['components'] => {
  const surface = surfaces[mode];

  return {
    MuiButtonBase: {
      // The press itself answers, at once, instead of a ripple that spreads after it.
      defaultProps: { disableRipple: true },
      styleOverrides: {
        root: ({ theme }) => ({
          '&:active': { opacity: press.dimOpacity },
          // The ripple also drew the keyboard focus.
          '&.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: -2,
          },
        }),
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          height: sizes.buttonHeight,
          borderRadius: radius.button,
          fontWeight: 600,
          boxShadow: 'none',
          backdropFilter: 'blur(20px)',
          transition: buttonTransition,
          ...pressStyles.control,
          '&.Mui-focusVisible': { outlineOffset: 2 },
        },
        sizeLarge: { height: sizes.buttonHeightLarge },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
          [media.canHover]: {
            '&:hover': {
              boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
              transform: 'translateY(-1px)',
            },
            '&:active': { transform: 'translateY(0)' },
          },
        },
        outlined: {
          backdropFilter: 'blur(20px)',
          [media.canHover]: {
            '&:hover': { transform: 'translateY(-1px)' },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: sizes.touchTarget,
          minHeight: sizes.touchTarget,
          transition: iconButtonTransition,
          ...pressStyles.control,
          // Buttons nested inside another control keep that control's size.
          '.MuiInputAdornment-root &, .MuiAlert-action &, .MuiAutocomplete-endAdornment &': {
            minWidth: 0,
            minHeight: 0,
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          height: sizes.inputHeight,
          backdropFilter: 'blur(20px)',
          '&.MuiInputBase-multiline': { height: 'auto' },
        },
        sizeSmall: { height: sizes.inputHeightSmall },
        // The browser's up/down arrows on number fields clash with the design; typing is the input.
        input: {
          '&[type=number]': { MozAppearance: 'textfield' },
          '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
            WebkitAppearance: 'none',
            margin: 0,
          },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: radius.control,
          background: surface.inputBg,
          border: `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          '&:hover': { background: surface.inputHover },
          '&.Mui-focused': {
            background: surface.inputFocus,
            borderColor: theme.palette.primary.main,
          },
          '&.Mui-error': { borderColor: theme.palette.error.main },
          '&:before': { display: 'none' },
          '&:after': { display: 'none' },
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: radius.card, backdropFilter: 'blur(20px)' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backdropFilter: 'blur(20px)',
          border: `1px solid ${surface.hairline}`,
        },
        elevation1: {
          backgroundColor: alpha(paperColor, surface.paperAlpha),
          boxShadow: surface.shadow1,
        },
        elevation2: { boxShadow: surface.shadow2 },
        elevation3: { boxShadow: surface.shadow3 },
      },
    },
    MuiDialog: {
      styleOverrides: { paper: { backdropFilter: 'blur(40px)', borderRadius: radius.dialog } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backdropFilter: 'blur(40px)',
          borderRadius: radius.row,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: FLOATING_BORDER,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }) => ({ minHeight: sizes.touchTarget, ...pressStyles.row(theme) }),
      },
    },
    MuiListItemButton: {
      styleOverrides: { root: ({ theme }) => pressStyles.row(theme) },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: TOOLTIP_BG,
          color: TOOLTIP_TEXT,
          backdropFilter: 'blur(24px)',
          borderRadius: radius.button,
          border: TOOLTIP_BORDER,
          fontSize: '0.8rem',
          fontWeight: 500,
          lineHeight: 1.5,
          padding: '8px 12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
          maxWidth: 280,
        },
        arrow: { color: TOOLTIP_BG, '&::before': { border: TOOLTIP_BORDER } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radius.control, backdropFilter: 'blur(20px)', fontWeight: 500 },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: { padding: 8 },
        track: { borderRadius: 12 },
        thumb: { boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' },
      },
    },
    // MUI keeps room for six weeks in every month; a five-week month left an empty band under the days.
    MuiDateCalendar: {
      styleOverrides: { root: { height: 'auto' } },
    },
    MuiDayCalendar: {
      styleOverrides: {
        // The month grids are stacked absolutely for the slide, so the shown month sets the height
        // and only the one sliding out stays absolute.
        slideTransition: {
          minHeight: 'auto',
          '& > *': { position: 'relative' },
          '& > .MuiPickersSlideTransition-slideExit': { position: 'absolute' },
        },
      },
    },
  };
};

/**
 * Builds the shared MUI theme from a brand palette and a color mode.
 *
 * @example
 * const theme = createAppTheme(defaultBrand, 'dark', { direction: 'rtl' });
 */
export const createAppTheme = (
  brand: BrandPalette,
  mode: ColorMode,
  { direction = 'ltr', fonts, themeOptions }: CreateAppThemeOptions = {}
): Theme => {
  const palette = brand[mode];
  const surface = surfaces[mode];

  return createTheme(
    {
      direction,
      // Passed at creation time so the family reaches every typography variant.
      typography: {
        fontFamily: fonts?.[direction] ?? defaultFonts[direction],
        fontWeightLight: 300,
        fontWeightRegular: 400,
        fontWeightMedium: 500,
        fontWeightBold: 700,
        button: { textTransform: 'none', fontWeight: 600 },
        h1: { fontWeight: 700, letterSpacing: '-0.02em' },
        h2: { fontWeight: 700, letterSpacing: '-0.01em' },
        h3: { fontWeight: 600, letterSpacing: '-0.01em' },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
      },
      palette: {
        ...palette,
        mode,
        action: {
          ...palette.action,
          hover: palette.action.hover ?? alpha(palette.primary.main, surface.hoverAlpha),
          selected: palette.action.selected ?? alpha(palette.primary.main, surface.selectedAlpha),
        },
      },
      transitions: {
        duration: {
          shortest: duration.fast,
          shorter: duration.base,
          short: duration.base,
          standard: duration.slow,
        },
      },
      components: buildComponents(mode, palette.background.paper),
    },
    themeOptions ?? {}
  );
};

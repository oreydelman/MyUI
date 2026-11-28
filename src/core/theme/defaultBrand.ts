import type { CoreBrandPalette } from './brand';

/** Lyra's palette, as the reference preset for what each slot needs. */
export const defaultBrand: CoreBrandPalette = {
  dark: {
    primary: { main: '#a78bfa', light: '#c4b5fd', dark: '#8b5cf6' },
    secondary: { main: '#94a3b8', light: '#cbd5e1', dark: '#64748b', contrastText: '#0a0f16' },
    error: { main: '#f87171', light: '#fca5a5', dark: '#dc2626' },
    success: { main: '#34d399', light: '#6ee7b7', dark: '#059669' },
    warning: { main: '#fbbf24', light: '#fcd34d', dark: '#f59e0b' },
    info: { main: '#29b6f6', light: '#4fc3f7', dark: '#0288d1' },
    background: { default: '#0a0f16', paper: '#151b24' },
    text: { primary: '#cfcfcf', secondary: '#94a3b8', disabled: '#475569' },
    divider: 'rgba(148, 163, 184, 0.12)',
    action: {
      active: '#f8fafc',
      disabled: '#475569',
      disabledBackground: 'rgba(148, 163, 184, 0.08)',
    },
  },
  light: {
    primary: { main: '#6c5ce7', light: '#a29bfe', dark: '#4834d4', contrastText: '#ffffff' },
    secondary: { main: '#64748b', light: '#94a3b8', dark: '#475569', contrastText: '#ffffff' },
    error: { main: '#d63031', light: '#ff7675', dark: '#b71c1c', contrastText: '#ffffff' },
    success: { main: '#41c871', light: '#34d399', dark: '#047857' },
    warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706', contrastText: '#ffffff' },
    info: { main: '#0288d1', light: '#03a9f4', dark: '#01579b', contrastText: '#ffffff' },
    background: { default: '#f1f3f7', paper: '#ffffff' },
    text: { primary: '#3b455c', secondary: '#64748b', disabled: '#94a3b8' },
    divider: 'rgba(15, 23, 42, 0.08)',
    action: {
      active: '#0f172a',
      disabled: '#94a3b8',
      disabledBackground: 'rgba(15, 23, 42, 0.05)',
    },
  },
};

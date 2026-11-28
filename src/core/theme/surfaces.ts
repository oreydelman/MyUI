/** Neutral slate surfaces: they depend on the mode, not the brand. */
export const surfaces = {
  dark: {
    hairline: 'rgba(148, 163, 184, 0.08)',
    inputBg: 'rgba(255, 255, 255, 0.04)',
    inputHover: 'rgba(255, 255, 255, 0.07)',
    inputFocus: 'rgba(255, 255, 255, 0.06)',
    paperAlpha: 0.7,
    shadow1: '0px 2px 8px rgba(0, 0, 0, 0.2)',
    shadow2: '0px 4px 12px rgba(0, 0, 0, 0.25)',
    shadow3: '0 8px 16px rgba(0, 0, 0, 0.15)',
    hoverAlpha: 0.08,
    selectedAlpha: 0.12,
  },
  light: {
    hairline: 'rgba(15, 23, 42, 0.07)',
    inputBg: 'rgba(15, 23, 42, 0.04)',
    inputHover: 'rgba(15, 23, 42, 0.06)',
    inputFocus: 'rgba(15, 23, 42, 0.05)',
    paperAlpha: 0.85,
    shadow1: '0px 2px 8px rgba(15, 23, 42, 0.06)',
    shadow2: '0px 4px 12px rgba(15, 23, 42, 0.09)',
    shadow3: '0 8px 16px rgba(15, 23, 42, 0.08)',
    hoverAlpha: 0.06,
    selectedAlpha: 0.1,
  },
} as const;

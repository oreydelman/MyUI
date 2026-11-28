import { type BrandPalette, defaultBrand } from '../src/web/theme';

/** A deliberately contrasting second brand, to catch anything that assumes purple. */
const forestBrand: BrandPalette = {
  dark: {
    ...defaultBrand.dark,
    primary: { main: '#fb923c', light: '#fdba74', dark: '#ea580c', contrastText: '#1c1207' },
    background: { default: '#0b120e', paper: '#142019' },
    text: { primary: '#d6ddd8', secondary: '#92a89a', disabled: '#4b6154' },
  },
  light: {
    ...defaultBrand.light,
    primary: { main: '#0f766e', light: '#14b8a6', dark: '#115e59', contrastText: '#ffffff' },
    background: { default: '#f3f6f1', paper: '#ffffff' },
    text: { primary: '#26372c', secondary: '#5b7164', disabled: '#93a89b' },
  },
};

export const brands = { lyra: defaultBrand, forest: forestBrand };

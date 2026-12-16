# @oreydelman/myui

Lyra's design as a component library, so any other app can have the same look with little work. Two
versions with matching names: **web** (React + MUI) and **native** (React Native / Expo). Theme,
layout, app shell, dialogs, form inputs and UI building blocks. Dark first, RTL ready, no business
logic. The repo is public: never commit secrets.

- [COMPONENTS.md](COMPONENTS.md): web components and when to use them
- [COMPONENTS_NATIVE.md](COMPONENTS_NATIVE.md): React Native components and when to use them
- [docs/USING_MYUI.md](docs/USING_MYUI.md): rules to paste into a consuming app's `CLAUDE.md`
- [DECISIONS.md](DECISIONS.md): design decisions and differences from Lyra
- [DESIGN_GUIDELINES.md](DESIGN_GUIDELINES.md): the source design spec

## What belongs here

A component goes in only when all four are true:

1. **No app words.** You can describe it without saying budget, bill, transaction or insurance.
2. **Two apps need it.** With one, it stays in that app until a second one needs it.
3. **It only displays.** It loads no data, calls no API and knows no app's pages. The app passes in
   the text, items and actions.
4. **Apps differ only by props or slots.** If it needs an "if this is Lyra" option, it is app-specific.

If unsure, keep it in the app. Lyra is the design baseline: what comes from Lyra keeps Lyra's design,
and where the two differ, MyUI changes. Examples and details are in [CLAUDE.md](CLAUDE.md).

## React Native / Expo

Import from `@oreydelman/myui/native` (and `/native/forms` for react-hook-form). Needs React 19,
React Native 0.88+, `@expo/vector-icons` and `react-native-safe-area-context`.

```powershell
npm i github:oreydelman/MyUI#v0.6.0 @expo/vector-icons react-native-safe-area-context
```

**pnpm** blocks the build of a git package until you allow it. The first install fails and prints
the exact entry, which includes the commit; add it to `pnpm-workspace.yaml` and install again. A
new version needs a new entry.

```yaml
allowBuilds:
  '@oreydelman/myui@git+https://github.com/oreydelman/MyUI.git#<commit>': true
```

```tsx
<SafeAreaProvider>
  <AppThemeProvider brand={brand} storage={AsyncStorage} storageKey="home:colorMode">
    <AppShell navigation={navigation} pathname={pathname} onNavigate={go}>
      {screens}
    </AppShell>
  </AppThemeProvider>
</SafeAreaProvider>
```

For Hebrew on a device, set the direction with `I18nManager.forceRTL`; the provider follows it. The
rest of this README is about the web version, except brand palettes (shared) and releasing.

## Install (web)

### From git (works today)

```powershell
npm i github:oreydelman/MyUI#v0.6.0
```

npm clones the tag, installs the dev dependencies and runs `prepare` to build, so the first install
takes a few minutes. The repo is public, so hosted builds (Vercel, CI) need no token.

### From GitHub Packages (after a tag has been published)

Add `.npmrc` next to the app's `package.json`:

```ini
@oreydelman:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Set `NODE_AUTH_TOKEN` to a GitHub personal access token (classic) with `read:packages`. Never commit
the token. Then:

```powershell
npm i @oreydelman/myui@0.6.0
```

## Peer dependencies (web)

Only `react` is required for every app. For web install:

```powershell
npm i react react-dom @mui/material@7 @mui/icons-material@7 @emotion/react @emotion/styled react-router-dom react-hook-form
```

Optional, per feature:

| You use                                                   | Install                                   |
| --------------------------------------------------------- | ----------------------------------------- |
| `/theme` (`AppThemeProvider`)                             | `@emotion/cache stylis stylis-plugin-rtl` |
| `/shell` (`AppLayout`, `BottomNav`, page header hooks)    | `framer-motion@12`                        |
| `/motion` (`SwipeToDelete`)                               | `framer-motion@12`                        |
| `/date` (`RHFDatePicker`, `MonthSelector`, `DaySelector`) | `@mui/x-date-pickers@8 dayjs`             |

Everything else (`@oreydelman/myui`, `/layout`, `/hooks`, `/dialogs`, `/inputs`, `/ui`) needs only the
required peers. MUI 7 and React 19 are the supported majors.

## Quick start

```tsx
import ChecklistIcon from '@mui/icons-material/Checklist';
import HomeIcon from '@mui/icons-material/Home';
import { SnackbarProvider } from '@oreydelman/myui';
import { AppLayout, type AppNavigation, BrandLogo, usePageHeader } from '@oreydelman/myui/shell';
import { AppThemeProvider } from '@oreydelman/myui/theme';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import { brand } from './theme/brand';

const home = { title: 'Home', icon: HomeIcon, route: '/home' };
const tasks = { title: 'Tasks', icon: ChecklistIcon, route: '/tasks' };
const navigation: AppNavigation = {
  sidebar: [{ id: 'main', items: [home, tasks] }],
  bottom: [home, tasks],
};
const logo = { logo: <BrandLogo icon="/icon.webp" name="Home" />, homeRoute: '/home' };

const HomePage = () => {
  usePageHeader('Home');

  return null;
};

export const App = () => (
  <AppThemeProvider brand={brand} storageKey="home:colorMode">
    <SnackbarProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout navigation={navigation} sidebar={{ brand: logo }} />}>
            <Route path="/home" element={<HomePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SnackbarProvider>
  </AppThemeProvider>
);
```

## Add a brand palette

A new app writes one file. Both modes are required; `action.hover` and `action.selected` are derived
from `primary`.

```ts
// src/theme/brand.ts
import { type BrandPalette, defaultBrand } from '@oreydelman/myui';

export const brand: BrandPalette = {
  dark: {
    ...defaultBrand.dark,
    primary: { main: '#fb923c', light: '#fdba74', dark: '#ea580c' },
    background: { default: '#0b120e', paper: '#142019' },
  },
  light: {
    ...defaultBrand.light,
    primary: { main: '#0f766e', light: '#14b8a6', dark: '#115e59', contrastText: '#ffffff' },
    background: { default: '#f3f6f1', paper: '#ffffff' },
  },
};
```

Spreading `defaultBrand` keeps Lyra's neutrals; override `text`, `divider` and the status colors as
needed. Check both modes in Storybook (add the palette to `.storybook/brands.ts`).

## Fonts and Hebrew

The package never loads fonts. Its defaults name **Nunito** (left-to-right) and **Heebo**
(right-to-left). Load them in the app's `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Nunito:wght@200..1000&family=Heebo:wght@100..900&display=swap"
  rel="stylesheet"
/>
```

For other families, pass them in; they reach every typography variant:

```tsx
const fonts = { ltr: '"Inter", sans-serif', rtl: '"Rubik", sans-serif' };

<AppThemeProvider fonts={fonts} direction={i18n.dir()} lang={i18n.language}>
```

Also keep `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`
so the bottom navigation clears the phone's home indicator.

## Develop

```powershell
npm install
```

```powershell
npm run storybook
```

The Storybook toolbar switches dark / light, LTR / RTL and two brands (Lyra purple, contrasting
forest).

```powershell
npm run check
```

`check` runs lint, format check, type check, tests, build and the built-package verification.

## Release a new version

1. Update the version (patch for fixes, minor for new components or breaking changes before 1.0):

   ```powershell
   npm version patch --no-git-tag-version
   ```

2. In `CHANGELOG.md`, move the "Unreleased" lines under the new version and date.
3. Run `npm run check`, commit, and merge to `main`.
4. Tag the commit and push the tag:

   ```powershell
   git tag -a v0.2.1 -m "v0.2.1"
   ```

   ```powershell
   git push origin main v0.2.1
   ```

5. [The publish workflow](.github/workflows/publish.yml) checks that the tag matches
   `package.json`, runs `check` and publishes to GitHub Packages. It uses only the built-in
   `GITHUB_TOKEN`; no secrets to configure. A published version cannot be overwritten: bump again.
6. Update consumers: change the `#v…` tag (git) or the version (registry).

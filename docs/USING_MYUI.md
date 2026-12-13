# Using MyUI in an app

For the `CLAUDE.md` of a consuming app. Paste the block for its platform.

## React Native / Expo apps

```markdown
## UI

UI comes from `@oreydelman/myui/native` (react-hook-form fields: `@oreydelman/myui/native/forms`). Read
`node_modules/@oreydelman/myui/COMPONENTS_NATIVE.md` before building any UI. Never recreate a
component that exists there. If something is missing, say so: it is either app-specific (build it
here from MyUI primitives) or belongs in MyUI itself.

- Never import the root `@oreydelman/myui`, MUI or react-dom.
- Layout with `Row` / `Column`; every screen starts with `PageLayout`; text is `AppText`.
- Screens register `usePageHeader` and, if they create something, `usePrimaryAction`.
- Confirmations are `ConfirmDialog`. Every data region handles loading, error and empty.
- Colors, spacing and radii come from `useTheme()`, never hex values.
- All text is translated: pass strings as props, and built-in ones through `MyUIProvider`.
- Right-to-left: use `start` / `end`, never `left` / `right`; transforms are not mirrored.
- Test on a phone and at 900px and wider, in dark and light, LTR and RTL.
```

Wiring, outermost first: `SafeAreaProvider` → `AppThemeProvider` → `MyUIProvider` (translations) →
`ErrorBoundary` → `SnackbarProvider` → `AppShell` → navigator.

## Web apps

```markdown
## UI

UI comes from `@oreydelman/myui`. Read `node_modules/@oreydelman/myui/COMPONENTS.md` before building any
UI. Never recreate a component that exists there. If something is missing, say so: it is either an
app-specific component (build it here from MyUI primitives) or belongs in MyUI itself.

- Layout with `Row` / `Column`, never raw `Box` / `div` / `Stack`. Every page starts with `PageLayout`.
- Pages register `usePageHeader` and, if they create something, `usePrimaryAction`. Hide inline
  create buttons below `md`: `sx={{ display: { xs: 'none', md: 'inline-flex' } }}`.
- Form fields are `TextInput` / `RHF*` inside a `FormProvider`, never raw `TextField`.
- Confirmations are `ConfirmDialog`. Every data region handles loading, error and empty.
- Colors come from the theme (`'primary.main'`, `alpha(theme.palette.x.main, n)`), never hex.
- `borderRadius: n` in `sx` means n × 4px. Prefer the `radius` tokens.
- All text is translated: pass strings as props, and built-in ones through `MyUIProvider`.
- Right-to-left is a primary layout: write CSS for left-to-right and let the plugin mirror it. Handle
  by hand only inline styles, `anchorOrigin`, `Tooltip` left/right placement and directional icons.
- Test at 360px, 900px and 1200px, in dark and light, LTR and RTL.
```

## Wiring checklist

1. Providers, outermost first: `LocalizationProvider` (only with `/date`) → `AppThemeProvider` →
   `MyUIProvider` (only with translations) → `ErrorBoundary` → `SnackbarProvider` → router.
2. `index.html`: viewport meta with `viewport-fit=cover`, and load the fonts (see the README).
3. One `storageKey` per app: `'<app>:colorMode'`.
4. Dev server errors about a missing module mean an optional peer isn't installed (see
   `COMPONENTS.md`, "Import paths").
5. Keep `labels`, `fonts`, `themeOptions` and navigation config stable (module constants or
   `useMemo`).

## Translations with i18next

```tsx
const useMyUILabels = (): Partial<MyUILabels> => {
  const { t, i18n } = useTranslation('common');

  return useMemo(
    () => ({
      cancel: t('buttons.cancel'),
      delete: t('buttons.delete'),
      create: t('buttons.create'),
      update: t('buttons.update'),
      retry: t('errors.retry'),
      required: field => t('validation.required', { field }),
      // Schemas that emit translation keys are translated here.
      fieldError: (message, field) => t(message, { field }),
    }),
    [t, i18n.language]
  );
};
```

Set every label you show to users; unset ones stay English. The full list is the `MyUILabels` type.

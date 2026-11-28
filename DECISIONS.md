# Decisions

## Open items from DESIGN_GUIDELINES §10

| #   | Item                             | Decision                                                                                                                                                                                                                                                                                           |
| --- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5   | Hebrew font                      | `createAppTheme` / `AppThemeProvider` take `fonts: { ltr, rtl }`, applied at theme creation so it reaches every variant. Defaults name Nunito and Heebo. The package loads no fonts (see README).                                                                                                  |
| 6   | `info` palette                   | Part of `BrandPalette` (required). `defaultBrand` uses MUI's blues.                                                                                                                                                                                                                                |
| 7   | Card radius                      | 16 everywhere, from the theme. `EmptyState` drops Lyra's local 8px.                                                                                                                                                                                                                                |
| 8   | Dialog radius                    | 20. `AppDialog` no longer overrides the theme to 12.                                                                                                                                                                                                                                               |
| 9   | Confirm dialog                   | Built: `ConfirmDialog`, always centered, pending state, stays open on failure.                                                                                                                                                                                                                     |
| 10  | Two empty / error families       | Only `EmptyState` and `ErrorState`.                                                                                                                                                                                                                                                                |
| 11  | Header heights                   | Top bar and sidebar header are both 56, including the collapsed sidebar header (Lyra's has no fixed height there).                                                                                                                                                                                 |
| 12  | Button heights, touch targets    | Small and medium 40, large 48. Icon buttons are at least 40×40 (not inside input adornments, alerts or autocomplete). **Differs from the default:** segmented options, filter chips, toggle and quick-pick pills grow to 40 only on `pointer: coarse`, so dense desktop toolbars keep Lyra's look. |
| 13  | Sticky hover lift                | Hover transforms are inside `@media (hover: hover)`.                                                                                                                                                                                                                                               |
| 14  | Snackbars over the bottom nav    | Offset by the bar height below `md`. The offset also applies in a layout without a bottom nav.                                                                                                                                                                                                     |
| 15  | Splash / manifest colors         | App assets; not part of this package.                                                                                                                                                                                                                                                              |
| 16  | Hardcoded crash / loading colors | Tokenized: `ErrorFallback` and the grid backdrop follow mode and brand.                                                                                                                                                                                                                            |
| 17  | Reset on Cancel                  | `FormDialog` resets on Cancel, close and success.                                                                                                                                                                                                                                                  |
| 18  | Motion durations                 | 150 / 200 / 300. 160 → 150; 220 and 250 → 200 (segmented thumb, nav color, dialog fade). No `transition: all`. The bottom-nav spring and the loading-screen choreography keep their own timing.                                                                                                    |
| 19  | Mobile page titles               | Kept as Lyra: no title on mobile.                                                                                                                                                                                                                                                                  |
| 20  | Language switcher                | Not in the package; use the `navBarEnd` or sidebar `footer` slot.                                                                                                                                                                                                                                  |

## Where this differs from Lyra's behavior

- **Page header hooks are safe with unstable values.** State and setters live in separate contexts,
  so `usePrimaryAction(() => …)` and inline JSX can't loop. The month-selector slot became a generic
  `useNavBarCenter(node)`.
- **Navigation rows are real links** (Lyra calls `navigate`), so they have `href` and
  `aria-current`. The drawer closes after a choice, and its close button shows below `md` (was `sm`).
- **`FormDialog` can stay open.** `onSubmit` may be async; the dialog closes on success, stays open
  when it throws or returns `false`. Lyra closes immediately.
- **Mobile sheet:** every contained button gets double width, whatever its color.
- **Inputs:** `TextInput` forwards its ref to the `<input>` and focuses the first invalid field; the
  wrapper column Lyra added is gone. `minLength` / `maxLength` have their own messages.
- **Toasts** no longer close on a click elsewhere, and the alert functions are referentially stable.
- **Undo countdown** is keyed by `actionKey`, not `Date.now()`. Under reduced motion the bar is
  invisible but still times the action. `useUndoableAction` is the generic core of Lyra's
  `usePendingDelete`; it flushes on `pagehide` instead of building a `fetch` by hand, so a `commit`
  that must survive tab close should use `keepalive`.
- **Multiline inputs** get `height: auto` from the theme.
- **No global `MuiDatePicker` override.** Lyra's hides the day grid to make a month picker, and sets
  app-specific date bounds. Use `RHFDatePicker monthYearOnly` or `MonthSelector`; add your own
  defaults through `themeOptions`.
- `QuickPickChip` takes a `trailing` node instead of formatting shekels; `MetricChip` takes a theme
  color instead of Lyra's "spending up is red" rule.

## Package structure

- **Root excludes anything with an optional peer.** `AppThemeProvider` is on `/theme` (emotion cache,
  stylis), the shell on `/shell` (framer-motion), date components on `/date`, `SwipeToDelete` on
  `/motion`. A root import therefore never fails in an app that skipped an optional peer. The date
  picker is in `/date`, not `/inputs`, for the same reason.
- **`framer-motion` stays required for the shell** rather than replacing the bottom-nav spring with
  CSS, which would change the design.
- **Code splitting is on for ESM and CJS** so each React context exists once.
- **`/theme` also re-exports the dependency-free theme functions**, but importing it requires the
  RTL peers. Import those functions from the root to avoid them.
- **Peer ranges are the tested majors** (React 19, MUI 7, date pickers 8, router 7). MUI 9 is
  untested and excluded.
- **Storybook** rather than Ladle: toolbar globals handle mode, direction and brand.
- **ESLint 9 flat config** with Lyra's rules (Lyra is on the end-of-life ESLint 8). `no-explicit-any`
  is an error here, and lint also forbids `@/` imports, i18n libraries and hex colors in components.

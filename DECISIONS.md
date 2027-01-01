# Decisions

## Open items from DESIGN_GUIDELINES §10

| #   | Item                             | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 5   | Hebrew font                      | `createAppTheme` / `AppThemeProvider` take `fonts: { ltr, rtl }`, applied at theme creation so it reaches every variant. Defaults name Nunito and Heebo. The package loads no fonts (see README).                                                                                                                                                                                                                                                                                                                                                                                    |
| 6   | `info` palette                   | Part of `BrandPalette` (required). `defaultBrand` uses MUI's blues.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 7   | Card radius                      | 16 everywhere, from the theme. `EmptyState` drops Lyra's local 8px.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 8   | Dialog radius                    | 12, as Lyra (0.16.0). It was 20 from the theme until 0.13.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 9   | Confirm dialog                   | Built: `ConfirmDialog`, always centered, pending state, stays open on failure.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 10  | Two empty / error families       | Only `EmptyState` and `ErrorState`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 11  | Header heights                   | As in Lyra: top bar 54, sidebar header 56, no fixed height or border when collapsed.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 12  | Button heights, touch targets    | Small and medium 40, large 48. Icon buttons are at least 40×40, except the top bar's theme (36), sidebar (30) and `MenuTriggerButton` (32) buttons, which keep Lyra's size but react to presses over 40 (not inside input adornments, alerts or autocomplete). **Differs from the default:** segmented options and filter chips grow to 40 only on `pointer: coarse`, so dense desktop toolbars keep Lyra's look. Toggle groups don't grow at all (0.16.0), as in Lyra. Quick-pick pills and the month selector's label keep their size and grow only their pressable area (0.17.0). |
| 13  | Sticky hover lift                | Hover transforms are inside `@media (hover: hover)`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 14  | Snackbars over the bottom nav    | Offset by the bar height below `md`. The offset also applies in a layout without a bottom nav.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 15  | Splash / manifest colors         | App assets; not part of this package.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 16  | Hardcoded crash / loading colors | Tokenized: `ErrorFallback` and the grid backdrop follow mode and brand.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 17  | Reset on Cancel                  | `FormDialog` resets on Cancel, close and success.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 18  | Motion durations                 | 150 / 200 / 300. 160 → 150; 220 → 200 (segmented thumb, nav color). Kept as Lyra since 0.16.0: the toggle-group thumb (220) and the dialog fade (250). No `transition: all`. The bottom-nav spring and the loading-screen choreography keep their own timing.                                                                                                                                                                                                                                                                                                                        |
| 19  | Mobile page titles               | Kept as Lyra: no title on mobile.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 20  | Language switcher                | `LanguageSelect` in the settings dialog, as in Lyra (0.21.0). It only displays; the app owns the language and its text.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

## Where this differs from Lyra's behavior

- **Presses shrink or tint instead of rippling, and bottom sheets drag.** Asked for by Or on
  2026-12-27, ahead of Lyra, which gets both when it moves to this version. Buttons and
  cards shrink; rows tint, because a full-width row that shrinks looks broken. The press uses the CSS
  `scale` property, so it adds to a control's own `transform`. Native has no brightness filter, so
  only filled buttons darken there, through opacity.
- **Sheets drag from the handle only on native.** A drag that starts on a native scroll view belongs
  to the system's scrolling, and taking it back is unreliable. On web a touch drags from anywhere
  once the content is scrolled to its top. An element with `touch-action: none` (a slider, a
  sortable row) keeps its own drag.
- **The sheet's drag is written without `framer-motion`**, because `/dialogs` may import required
  peers only. The spring and the release rule are in `src/core/motion`, shared with native.

- **Page header hooks are safe with unstable values.** State and setters live in separate contexts,
  so `usePrimaryAction(() => …)` and inline JSX can't loop. The month-selector slot became a generic
  `useNavBarCenter(node)`.
- **Navigation rows are real links** (Lyra calls `navigate`), so they have `href` and
  `aria-current`. The drawer closes after a choice and is always 246 wide
  (Lyra's followed its content, 230 to 248), 9 narrower than the 255 sidebar.
- **The web drawer slides from where a swipe let go.** MUI's `Slide` measures the paper with its
  transform cleared before it slides, so a drawer released mid-swipe flashed fully open first
  (`useSwipeReleasePosition` puts the release position back as the slide's start).
- **`FormDialog` can stay open.** `onSubmit` may be async; the dialog closes on success, stays open
  when it throws or returns `false`. Lyra closes immediately.
- **Mobile sheet:** every contained button gets double width, whatever its color.
- **Inputs:** `TextInput` forwards its ref to the `<input>` and focuses the first invalid field.
  It keeps Lyra's wrapper column (restored in 0.16.0). `minLength` / `maxLength` have their own
  messages.
- **`sx` is merged, not replaced.** `AppDialog` and the other components keep their defaults and add
  the caller's `sx` after them; Lyra's `LyraDialog` dropped its defaults when given `sx`. To remove a
  default, set it (for example `py: 0`). `ScrollableColumn` is the exception: a plain `sx` object
  replaces its defaults key by key, so a scalar can clear a responsive default.
- **Toasts** no longer close on a click elsewhere, and the alert functions are referentially stable.
- **Undo countdown** is keyed by `actionKey`, not `Date.now()`. Under reduced motion the bar is
  invisible but still times the action. `useUndoableAction` is the generic core of Lyra's
  `usePendingDelete`; it flushes on `pagehide` instead of building a `fetch` by hand, so a `commit`
  that must survive tab close should use `keepalive`.
- **Multiline inputs** get `height: auto` from the theme.
- **Native drawer swipe zone** starts 20 points in from the start edge and is 44 wide. The web
  sidebar (MUI's `SwipeableDrawer`, as in Lyra) opens from the edge itself. On a phone the edge
  belongs to Android's back gesture and the browser's back swipe, so a zone there would either
  never fire or take back away. Dragging the open drawer closed works the same on both.
- **No global `MuiDatePicker` override.** Lyra's hides the day grid to make a month picker, and sets
  app-specific date bounds. Use `RHFDatePicker monthYearOnly` or `MonthSelector`; add your own
  defaults through `themeOptions`.
- `QuickPickChip` takes a `trailing` node instead of formatting shekels; `MetricChip` takes a theme
  color instead of Lyra's "spending up is red" rule.

## Native version (0.2.0)

- **One package, three source folders:** `core` (logic, labels, brand, tokens), `web`, `native`.
  Lint and `verify:dist` keep web and native from importing each other. One package, because a git
  install can't take a subfolder.
- **Every peer except `react` is now optional**, so a native app doesn't install MUI and a web app
  doesn't install React Native. Web import paths are unchanged.
- **Controlled inputs first** (`Input`, `SelectInput`, …); react-hook-form wrappers live on
  `/native/forms`, so apps without it don't need it.
- **No router or date library.** `AppShell` takes `pathname` and `onNavigate`; dates are
  `YYYY-MM-DD` strings; animations use React Native `Animated`; the only native peers are
  safe-area-context and `@expo/vector-icons`. The app frame's own controls are Material icons, as
  on web; icon names passed as strings are Ionicons.
- **Primitives exist only on native** (`AppText`, `Button`, `IconButton`, `Card`): web uses MUI's.
- **Naming:** `onClick` is `onPress`, `sx` is `style`. No backdrop blur, gradients or hover effects.
- **Page header slots are stacked** on both platforms: the latest screen wins and the one below
  returns when it leaves.
- **Ambient animations** (skeleton pulse, pulse rings) are slower than the 150 / 200 / 300 set.
- **Installing from git builds both versions**, so the first install also downloads React Native
  build tooling, even for a web app.

## Motion

- **`SwipeToDelete` no longer matches Lyra's old `SwipeableCard`.** Or asked for the row to follow the
  finger, accept a flick and slide out. Lyra switches to this version.
- **`RollingNumber`, `RowEntrance` and `SlideOnChange` have no Lyra original.** Or asked for them in
  MyUI so every app gets them.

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

## Phone Back

- **Back closes one layer per press, newest first.** A menu, a sheet, a dialog, an expanded row or a
  form's later step is a layer; Back leaves the page only when none is open.
- **Android uses `CloseWatcher`, other browsers a history entry.** Android browsers give Back to a
  `CloseWatcher` before moving through history. It leaves the address and the router alone, and it
  works for several presses in a row, where Chrome skips history entries added without a new tap.
  Only Android: on a computer a `CloseWatcher` gets Escape and not the browser's Back.
- **The history way keeps one extra entry, not one per layer.** The browser tells a page about Back
  only after going back, so while anything is open the page keeps a copy of its own entry on top
  and puts it back after each press while more is open. One entry per layer would leave dead
  entries behind whenever the app closes a layer itself, since a page cannot remove history.
- **One stack for the whole app.** Separate listeners would each close their view on the same
  press.
- **Leaving from the app goes through `leaveBackLayers`.** A router `back()` or `replace()` while the
  copy is on top would land on the copy or replace it, leaving the page reachable again by Back.

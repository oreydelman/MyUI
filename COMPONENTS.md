# MyUI component index: web

React Native and Expo apps: read `COMPONENTS_NATIVE.md` instead.

Read this before building any UI. If a row fits, use that component; don't recreate it.
Every component accepts `sx` (or the underlying MUI props) unless noted. Props with `?` are optional.

## Decision guide

| I need…                                                  | Use                                                                                          |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| a horizontal / vertical flex container                   | `Row` / `Column`                                                                             |
| something centered in the free space                     | `Center`                                                                                     |
| the page container                                       | `PageLayout`                                                                                 |
| the whole app frame (sidebar, top bar, bottom nav)       | `AppLayout` (`/shell`)                                                                       |
| a page title, a create action, top-bar controls          | `usePageHeader`, `usePrimaryAction`, `useNavBarActions`, `useNavBarCenter`                   |
| theme, dark/light, RTL                                   | `AppThemeProvider` (`/theme`)                                                                |
| a form field                                             | `TextInput`                                                                                  |
| a form dropdown                                          | `RHFSelect` (grouped: `RHFGroupedSelect`)                                                    |
| a form on/off value                                      | `RHFSwitch`                                                                                  |
| `LanguageSelect`                                         | the language menu in settings, with flags                                                    | `label`, `value`, `languages: { code, label, flag }[]`, `onChange` | other choices (`RHFSelect`) |
| a form choice between 2–4 options                        | `RHFToggleGroup`                                                                             |
| a form date or month                                     | `RHFDatePicker` (`/date`)                                                                    |
| a form icon choice                                       | `RHFIconPicker`                                                                              |
| a view switch (range, sort, layout icons), not form data | `SegmentedToggle`                                                                            |
| a status filter over a list                              | `FilterChips`                                                                                |
| a multi-value filter                                     | `MultiSelectChip`                                                                            |
| to browse by month / day                                 | `MonthSelector` / `DaySelector` (`/date`)                                                    |
| a create or edit form in a popup                         | `FormDialog`                                                                                 |
| a "are you sure?"                                        | `ConfirmDialog`                                                                              |
| any other popup or panel                                 | `AppDialog`                                                                                  |
| undo instead of confirm (cheap, frequent delete)         | `useUndoableAction` + `UndoSnackbar`                                                         |
| to say an action worked or failed                        | `useSnackbar`                                                                                |
| "nothing here yet" / "no results"                        | `EmptyState`                                                                                 |
| "couldn't load"                                          | `ErrorState`                                                                                 |
| "loading" in a data region                               | `ListSkeleton` / `CardGridSkeleton`, or `Skeleton` shapes                                    |
| "loading" while the app boots                            | `LoadingScreen`                                                                              |
| a crash screen                                           | `ErrorBoundary` (+ `ErrorFallback`)                                                          |
| a grid of editable things                                | `CardGrid` + `ClickableCard` + `AddTile`                                                     |
| a controlled choice between 2–4 options                  | `ToggleGroup`                                                                                |
| the signed-in user's avatar, name and actions            | `AccountMenu`                                                                                |
| a "⋮" menu                                               | `MenuTriggerButton` + `ActionMenu`                                                           |
| a list row                                               | `ListRow` + `IconFrame`                                                                      |
| a titled dashboard card                                  | `SectionCard` + `ViewAllLink`                                                                |
| a settings screen                                        | `SettingsDialog` with `SettingsGroup` + `SettingsRow`, `LanguageSelect`, `ExpandableSection` |
| a status or figure badge                                 | `MetricChip`                                                                                 |
| a one-tap preset                                         | `QuickPickChip`                                                                              |
| a person's photo, initials or icon                       | `Avatar`                                                                                     |
| a title or name edited in place                          | `EditableText`                                                                               |
| edit and delete at the end of a card or row              | `EditDeleteButtons`                                                                          |
| to add files (drop or choose)                            | `FileDropZone`                                                                               |
| a balance or total that changes on screen                | `RollingNumber`                                                                              |
| a just-added row to land in its list                     | `RowEntrance`                                                                                |
| to step through months or days with a direction          | `SlideOnChange`                                                                              |
| an inline explanation                                    | `InfoTooltip`                                                                                |
| a floating create button on desktop                      | `ActionFab`                                                                                  |

A data component renders its states in this order: **loading → error → empty → content**.

## Import paths

`@oreydelman/myui` (root) re-exports `/layout`, `/hooks`, `/dialogs`, `/inputs`, `/ui`, labels and the
theme functions. These need an extra optional peer, so they are **only** on their subpath:

| Subpath                                       | Extra peers                                     |
| --------------------------------------------- | ----------------------------------------------- |
| `@oreydelman/myui/theme` (`AppThemeProvider`) | `@emotion/cache`, `stylis`, `stylis-plugin-rtl` |
| `@oreydelman/myui/shell`                      | `framer-motion`                                 |
| `@oreydelman/myui/date`                       | `@mui/x-date-pickers`, `dayjs`                  |
| `@oreydelman/myui/motion`                     | `framer-motion`                                 |

In the tables, "root" means `@oreydelman/myui` or the named subpath; other values are the only path.

## Theme and labels

| Name                                             | Import         | Use when                                                     | Key props                                                                           | Don't use for                                         |
| ------------------------------------------------ | -------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `AppThemeProvider`                               | `/theme`       | once, at the app root                                        | `brand`, `direction`, `lang?`, `storageKey`, `fonts?`, `themeOptions?`              | scoping colors to one section                         |
| `useAppTheme`                                    | root, `/theme` | reading or changing the color mode                           | returns `mode`, `toggleColorMode`, `setColorMode`                                   | reading theme tokens (use MUI `useTheme`)             |
| `createAppTheme`                                 | root, `/theme` | you need the MUI theme object (tests, custom provider)       | `brand`, `mode`, `{ direction, fonts, themeOptions }`                               | normal apps (the provider calls it)                   |
| `defaultBrand`                                   | root, `/theme` | the Lyra palette, or a base to spread                        | type `BrandPalette`                                                                 |                                                       |
| `resolveThemeColor`                              | root, `/theme` | turning `'success'` or an entity color into CSS              | `(theme, color)`                                                                    | plain `sx` colors                                     |
| `radius`, `sizes`, `duration`, `easing`, `media` | root, `/theme` | matching the design tokens in custom UI                      |                                                                                     | colors                                                |
| `pressStyles`, `pressTransition`                 | root, `/theme` | an app's own pressable that should answer like the library's | `pressStyles.control`, `.card`, `.row` in `sx`; `pressTransition` for the first two | MUI buttons, `ClickableCard`, `ListRow`: they have it |
| `MyUIProvider`                                   | root           | translating built-in strings                                 | `labels`                                                                            | text you pass as props                                |
| `useLabels`                                      | root           | reusing a built-in string                                    |                                                                                     | app copy                                              |

## Layout (root, `/layout`)

| Name                | Use when                                 | Key props                                    | Don't use for                            |
| ------------------- | ---------------------------------------- | -------------------------------------------- | ---------------------------------------- |
| `Row`               | children side by side                    | MUI `Stack` props                            | stacking vertically                      |
| `Column`            | children stacked                         | MUI `Stack` props                            |                                          |
| `Center`            | centering a spinner or state             | `Column` props                               | page containers                          |
| `ScrollableColumn`  | an inner scrolling region                | `maxHeight?`; a plain `sx` replaces defaults | the page itself (`AppLayout` scrolls it) |
| `ResponsiveRow`     | a row that stacks below 600px            | `Stack` props                                | rows that must stay horizontal           |
| `PageLayout`        | the root of every page                   | `hasNaturalHeight?` (long pages), `spacing?` | sections inside a page                   |
| `getScrollbarStyle` | the themed scrollbar on your own element | `sx={getScrollbarStyle}`                     |                                          |

## Hooks (root, `/hooks`)

| Name                              | Use when                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------- |
| `useIsSmallScreen`                | below 900px: mobile shell behavior                                                          |
| `useIsMobile`                     | below 600px: phone-only behavior                                                            |
| `useIsLargeScreen`                | 1200px and up                                                                               |
| `useOpen`                         | dialog state: `[isOpen, open, close]`                                                       |
| `useDebouncedValue`               | waiting for typing to stop                                                                  |
| `useMinLoadingDuration`           | stopping a loader from flashing                                                             |
| `useOnlineStatus`                 | showing offline state                                                                       |
| `useUndoableAction`               | optimistic delete with undo: `pending`, `trigger`, `undo`, `expire`                         |
| `useDragScroll`                   | mouse-dragging a horizontal strip                                                           |
| `useInViewTrigger`                | infinite scroll sentinel                                                                    |
| `useFittingRowCount`              | showing only as many rows as fit (`FIT_ROW_ATTRIBUTE`)                                      |
| `useBackLayer`, `leaveBackLayers` | the phone's Back closes your own open view; MyUI's dialogs, menus and pickers already do it |
| `useTilt`                         | a card or device leaning in 3D toward the mouse, and with a drag                            |

## App shell (`/shell`)

| Name                                       | Use when                                        | Key props                                                                                                                                | Don't use for                |
| ------------------------------------------ | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `AppLayout`                                | the signed-in app frame, as a layout route      | `navigation: { sidebar, drawer?, bottom }`, `sidebar?: { brand, headerContent, footer, storageKey }`, `navBarEnd?`, `createButtonProps?` | login or marketing pages     |
| `usePageHeader`                            | titling a page (desktop top bar)                | `(title, breadcrumbs?)`                                                                                                                  | mobile headings              |
| `usePrimaryAction`                         | the page's one create action (mobile "+")       | `(fn \| null)`                                                                                                                           | secondary actions            |
| `useNavBarActions`                         | controls next to the title                      | `(node)`                                                                                                                                 | the create button            |
| `useNavBarCenter`                          | a period selector in the top bar                | `(node)`                                                                                                                                 | more than one control        |
| `usePageHeaderState`, `PageHeaderProvider` | building a custom shell                         |                                                                                                                                          | pages inside `AppLayout`     |
| `Sidebar`                                  | custom shells only                              | `sections`, `drawerSections?`, `brand?`, `footer?`, `expanded?`, `mobileOpen`                                                            | inside `AppLayout`           |
| `SidebarFooterButton`                      | an action in the sidebar footer                 | `icon`, `label`                                                                                                                          | navigation (add a `NavItem`) |
| `useSidebar`                               | slot content reacting to collapse               | `expanded`, `isDrawer`, `closeDrawer`                                                                                                    |                              |
| `NavBar`                                   | custom shells only                              | `end?`, `showThemeToggle?`                                                                                                               | inside `AppLayout`           |
| `BottomNav`                                | custom shells only                              | `items` (max 4), `createButtonProps?`                                                                                                    | tabs inside a page           |
| `BrandLogo`                                | the app icon and wordmark                       | `icon`, `name`, `showWordmark?`                                                                                                          |                              |
| `ThemeToggleButton`                        | a theme switch outside the top bar (login page) |                                                                                                                                          |                              |
| `findActiveItem`, `isNavItemActive`        | your own nav highlighting                       |                                                                                                                                          |                              |

`NavItem`: `{ title, icon, route, badge?, matchPrefix? }`. `NavSection`: `{ id, title?, icon?, collapsible?, items }`.
On desktop, title + icon = collapsible group with a row as its header; title + `collapsible` = small title with an
arrow that opens and closes the section; title alone = small title.

## Dialogs (root, `/dialogs`)

Render dialogs only while open: `{isOpen && <XDialog … />}`.

A dialog inside a clickable card never triggers the card, and a date picker, menu or popper
opened inside a dialog closes on a tap elsewhere. `FormDialog` keeps its buttons in view; to scroll only
part of a form, give that part a `ScrollableColumn` with `flex: 1, minHeight: 0`. Don't add `stopPropagation` around them: it hides
the tap from those popups.

A bottom sheet closes with a drag down or a flick, through `closeDialog`, like a tap outside. Give an
element inside it that handles its own vertical drag `touch-action: none`.

| Name             | Use when                                                  | Key props                                                                                                                   | Don't use for                          |
| ---------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `AppDialog`      | content panels: dialog on desktop, bottom sheet on mobile | `isOpen`, `closeDialog`, `title`, `titleIcon?`, `forceDialog?`, `maxWidth?`; children are `DialogContent` / `DialogActions` | confirmations, simple forms            |
| `FormDialog`     | create / edit forms (inside `FormProvider`)               | `title`, `onSubmit` (throw or return `false` to stay open), `isUpdateForm?`, `submitLabel?`, `isPending?`                   | multi-step flows (compose `AppDialog`) |
| `ConfirmDialog`  | delete, leave, remove, "are you sure"                     | `title`, `description?`, `onConfirm`, `confirmLabel?`, `confirmColor?`, `isPending?`, `titleIcon?`, `children?`             | forms; cheap deletes (use undo)        |
| `SettingsDialog` | an app\'s settings, in sections                           | `title`, `sections: { id, label, icon, content }[]`, `initialSection?`                                                      | one short form (`FormDialog`)          |

## Inputs (root, `/inputs`)

All `RHF*` fields and `TextInput` need a surrounding react-hook-form `FormProvider`. With a schema
resolver, don't also pass `required` / `rules`.

| Name                | Use when                                   | Key props                                                                                                                        | Don't use for                                 |
| ------------------- | ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `TextInput`         | any typed field                            | `name`, `label`, `required?`, `type?`, `min?`/`max?`, `minLength?`/`maxLength?`, `thousandSeparators?`, `stepper?`, `multiline?` | fields outside a form (MUI `TextField`)       |
| `RHFSelect`         | pick one from a list                       | `name`, `options: { value, label, content? }[]`                                                                                  | 2–4 options (`RHFToggleGroup`)                |
| `RHFGroupedSelect`  | pick one from grouped options              | `groups: { label?, options }[]`                                                                                                  |                                               |
| `RHFSwitch`         | boolean setting in a form                  | `name`, `label`, `helper?`                                                                                                       | immediate settings (`SettingsRow` + `Switch`) |
| `LanguageSelect`    | the language menu in settings, with flags  | `label`, `value`, `languages: { code, label, flag }[]`, `onChange`                                                               | other choices (`RHFSelect`)                   |
| `ToggleGroup`       | 2–4 short options, controlled (no form)    | `options: { value, label, icon?, color? }[]`, `value`, `onChange`                                                                | form fields (`RHFToggleGroup`)                |
| `RHFToggleGroup`    | 2–4 short options                          | `name`, `options: { value, label, icon?, color? }[]`                                                                             | view switching                                |
| `RHFIconPicker`     | storing an icon name                       | `name`, `icons: Record<string, Icon>`                                                                                            |                                               |
| `SegmentedToggle`   | view options (not form data)               | `options` (`icon?`, `iconOnly?`), `value`, `onChange`, `ariaLabel`, `equalWidth`                                                 | form values, status filters                   |
| `MultiSelectChip`   | filtering by several values                | `label`, `items`, `selectedIds`, `onChange`                                                                                      | form fields                                   |
| `buildGroupedItems` | headers and dividers for `MultiSelectChip` | `(groups)`                                                                                                                       |                                               |

## Date (`/date`)

`RHFDatePicker` and `DaySelector` need MUI's `LocalizationProvider` with the dayjs adapter.

| Name            | Use when                                | Key props                                                                      | Don't use for |
| --------------- | --------------------------------------- | ------------------------------------------------------------------------------ | ------------- |
| `RHFDatePicker` | a date in a form; value is `YYYY-MM-DD` | `name`, `monthYearOnly?`, `minDate?`, `maxDate?`, `open?`/`onOpen?`/`onClose?` | date-times    |
| `MonthSelector` | browsing data by month                  | `value`, `onChange`, `minDate?`, `maxDate?`, `formatLabel?`                    | form fields   |
| `DaySelector`   | browsing data by day                    | `value`, `onChange`, `format?`                                                 | form fields   |

## UI (root, `/ui`)

| Name                | Use when                                                                  | Key props                                                                                                                                                                  | Don't use for                            |
| ------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `EmptyState`        | a region has no data                                                      | `icon`, `title`, `description?`, `action?` (`buttonProps?`), `isMuted?` (filtered), `variant?` (`inline` inside a card), `onDropFiles?` (also a drop area, computers only) | errors, loading                          |
| `ErrorState`        | a region failed to load                                                   | `message?`, `onRetry?`                                                                                                                                                     | form errors, crashes                     |
| `ErrorBoundary`     | catching render crashes                                                   | `fallback?`, `onError?`                                                                                                                                                    | request errors                           |
| `ErrorFallback`     | a full-screen crash page                                                  | `onReload?`, `icon?`, `title?`, `description?`                                                                                                                             | region errors                            |
| `Skeleton`          | one loading shape; build a page's skeleton from them                      | `width?`, `height`, `radius?` (theme name or number; `pill` on a square is a circle)                                                                                       | lists and card grids (use the two below) |
| `ListSkeleton`      | loading a list                                                            | `rows?`, `hasTrailing?`                                                                                                                                                    | other layouts (compose `Skeleton`)       |
| `CardGridSkeleton`  | loading a card grid                                                       | `count?`, `cardHeight?`, `columns?`                                                                                                                                        |                                          |
| `LoadingScreen`     | app boot                                                                  | `icon?`, `caption?`                                                                                                                                                        | data loading                             |
| `PulseIcon`         | the pulsing brand mark                                                    | `icon`, `size?`, `animateEntry?`                                                                                                                                           | spinners                                 |
| `SnackbarProvider`  | once, inside the theme provider                                           | `autoHideDuration?`                                                                                                                                                        |                                          |
| `useSnackbar`       | toasts: `alertSuccess`, `alertError`, `alertWarning`, `alertInfo`         |                                                                                                                                                                            | undo, field errors                       |
| `UndoSnackbar`      | offering undo                                                             | `open`, `actionKey`, `message`, `onUndo`, `onExpire`                                                                                                                       | notifications                            |
| `CardGrid`          | 1 / 2 / 3 column grid                                                     | `columns?`                                                                                                                                                                 | lists                                    |
| `ClickableCard`     | an entity card that opens on click                                        | `onClick`, `accentColor?`, `isHighlighted?`                                                                                                                                | static content (`Card`)                  |
| `AddTile`           | dashed "add one" tile or bar inside a list                                | `label`, `onClick`, `variant?: 'tile' \| 'bar'`, `description?`, `icon?`                                                                                                   | a page's main action (`Button`)          |
| `SectionCard`       | a titled page section                                                     | `title`, `action?`                                                                                                                                                         | clickable entities                       |
| `ViewAllLink`       | "See all" in a header                                                     | `to`, `label?`                                                                                                                                                             | primary actions                          |
| `ListRow`           | icon, title, subtitle, value                                              | `title`, `subtitle?`, `icon?`, `value?`, `onClick?`, `endAction?`                                                                                                          | tabular data (MUI `Table`)               |
| `IconFrame`         | tinted or raised icon tile                                                | `icon`, `color?`, `size?`, `variant?`                                                                                                                                      | buttons                                  |
| `ActionMenu`        | overflow actions                                                          | `items: { label, onClick, icon?, color?, disabled?, tooltip?, hasDivider? }[]`, `anchorEl`, `open`, `onClose`, `header?`                                                   | choosing a value                         |
| `AccountMenu`       | the signed-in user in a sidebar or header                                 | `name`, `email?`, `photoSrc?`, `badge?`, `items` (as `ActionMenu`), `isCompact?`                                                                                           | actions on a card or row                 |
| `MenuTriggerButton` | the "⋮" that opens it                                                     | `onClick`                                                                                                                                                                  | other icon buttons                       |
| `SettingsGroup`     | a titled list of settings                                                 | `title?`                                                                                                                                                                   |                                          |
| `SettingsRow`       | label + helper + control                                                  | `label`, `helper?`, children                                                                                                                                               | form fields                              |
| `ExpandableSection` | collapsible content                                                       | `title`, `defaultExpanded?`, `isExpanded?`                                                                                                                                 | sidebar groups (config does it)          |
| `FilterChips`       | one-of status filter                                                      | `options`, `value`, `onChange`                                                                                                                                             | multi-select, form values                |
| `QuickPickChip`     | apply a preset in one tap                                                 | `label`, `trailing?`, `isActive?`, `startAdornment?`                                                                                                                       | filtering                                |
| `MetricChip`        | small tinted status / figure; with a `tooltip` it keeps its clicks        | `label`, `color?`, `icon?`, `tooltip?`, `isLtr?`                                                                                                                           | actions                                  |
| `InfoTooltip`       | a "?" explanation                                                         | `content`                                                                                                                                                                  | essential information                    |
| `ActionFab`         | desktop floating create button                                            | `onClick` or `actions`, `buttonProps?` (e.g. a `data-*` tour hook)                                                                                                         | mobile (`usePrimaryAction`)              |
| `Avatar`            | a person's photo, with initials or an icon when there is none             | `src?`, `name?`, `icon?`, `color?`, `size?`, `isHighlighted?`                                                                                                              | logos and icons (`IconFrame`)            |
| `EditableText`      | text edited in place (click, pencil on hover)                             | `value`, `onChange`, `placeholder?`, `variant?`, `maxLength?`, `showPencil?`                                                                                               | form fields (`TextInput`)                |
| `EditDeleteButtons` | pencil and bin on a card; clicks never reach the card                     | `onDelete`, `onEdit?`, `editLabel?`, `deleteLabel?`, `disabled?`                                                                                                           | more than two actions (`ActionMenu`)     |
| `FileDropZone`      | drop or choose files                                                      | `onFiles`, `accept?`, `isMultiple?`, `title?`, `hint?`, `note?`, `buttonLabel?`                                                                                            | a single "attach" button                 |
| `RollingNumber`     | a figure that changes while it is on screen: only the changed digits roll | `text` (already formatted)                                                                                                                                                 | figures that never change (`Typography`) |
| `RowEntrance`       | a row the user just added opens its place in the list                     | `isNew`, a stable `key`                                                                                                                                                    | rows that load with the list             |
| `SlideOnChange`     | content that steps back and forth, such as months                         | `position` (a number that grows ahead)                                                                                                                                     | page changes, tabs                       |

## Motion (`/motion`)

| Name            | Use when                                                                            | Key props                                               | Don't use for          |
| --------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------- |
| `SwipeToDelete` | touch shortcut to delete a row; pass `opensConfirmation` when `onDelete` asks first | `onDelete`, `opensConfirmation?`, `label?`, `disabled?` | the only way to delete |

## Not in this package

Tables, tabs, progress bars, banners, buttons, avatars and charts: use MUI directly; the theme
styles them. Money and number formatting is the app's job. Anything that knows about a domain or an
API belongs in the app.

# MyUI component index: React Native

Read this before building any UI in a React Native or Expo app. For web apps read `COMPONENTS.md`.
If a row fits, use that component; don't recreate it.

| Import from                     | Holds                                    |
| ------------------------------- | ---------------------------------------- |
| `@oreydelman/myui/native`       | everything except react-hook-form fields |
| `@oreydelman/myui/native/forms` | react-hook-form fields and `FormDialog`  |

Never import the root `@oreydelman/myui` in a native app: that is the web version.

## Decision guide

| I need…                                                 | Use                                                                                |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| theme and dark/light                                    | `AppThemeProvider`, `useTheme`                                                     |
| the app frame (header, side panel, drawer, bottom tabs) | `AppShell`                                                                         |
| text / a button / an icon button / a surface            | `AppText` / `Button` / `IconButton` / `Card`                                       |
| a horizontal / vertical container                       | `Row` / `Column`                                                                   |
| the screen container                                    | `PageLayout`                                                                       |
| a screen title, create action, back button              | `usePageHeader`, `usePrimaryAction`, `useBackAction`                               |
| a text or number field                                  | `Input` / `NumberInput` (react-hook-form: `TextInput`)                             |
| a dropdown                                              | `SelectInput` (`RHFSelect`, `RHFGroupedSelect`)                                    |
| on/off                                                  | `SwitchInput` (`RHFSwitch`)                                                        |
| 2–4 choices                                             | `ToggleGroup` (`RHFToggleGroup`)                                                   |
| a date or month                                         | `DateInput` (`RHFDatePicker`) , `presentation` (`dialog` / `dropdown`)             |
| to browse by month / day                                | `MonthSelector` / `DaySelector`                                                    |
| a view switch / status filter / multi-filter            | `SegmentedToggle` / `FilterChips` / `MultiSelectChip`                              |
| "are you sure?"                                         | `ConfirmDialog`                                                                    |
| a create or edit popup                                  | `FormDialog` (without react-hook-form: `AppDialog`)                                |
| any other popup                                         | `AppDialog` with `DialogContent`, `DialogActions`                                  |
| undo instead of confirm                                 | `useUndoableAction` + `UndoSnackbar`                                               |
| success / error message                                 | `useSnackbar`                                                                      |
| empty / failed / loading region                         | `EmptyState` / `ErrorState` / `ListSkeleton`, `CardGridSkeleton`, `Skeleton`       |
| app boot / crash                                        | `LoadingScreen` / `ErrorBoundary`                                                  |
| a list row / a section / a card grid                    | `ListRow` + `IconFrame` / `SectionCard` / `CardGrid` + `ClickableCard` + `AddTile` |
| the signed-in user's avatar, name and actions           | `AccountMenu`                                                                      |
| an overflow menu                                        | `MenuTriggerButton` + `ActionMenu`                                                 |
| a person's photo / text edited in place / adding files  | `Avatar` / `EditableText` / `FileDropZone`                                         |
| edit and delete at the end of a card or row             | `EditDeleteButtons`                                                                |

A data component renders its states in this order: **loading → error → empty → content**.
Icons are Ionicons names, or a function `({ color, size }) => node` (`IconSource`).

## Theme, primitives, layout

| Name                                                                              | Use when                                    | Key props                                                             |
| --------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------- |
| `AppThemeProvider`                                                                | once, at the root                           | `brand`, `direction`, `fonts`, `storage`, `storageKey`, `defaultMode` |
| `useTheme`                                                                        | reading colors, spacing, radius, typography |                                                                       |
| `useAppTheme`                                                                     | changing the color mode                     | `toggleColorMode`, `setColorMode`, `mode`                             |
| `createNativeTheme`, `resolveThemeColor`, `alpha`, `contrastText`, `getPressTint` | custom styling                              |                                                                       |
| `MyUIProvider`, `useLabels`                                                       | translating built-in strings                | `labels`                                                              |
| `AppText`                                                                         | all text                                    | `variant`, `color`, `weight`, `align`                                 |
| `Icon`                                                                            | one icon                                    | `icon`, `color`, `size`, `mirrorInRtl`                                |
| `Button`                                                                          | actions                                     | `label`, `variant`, `color`, `size`, `icon`, `loading`, `onPress`     |
| `IconButton`                                                                      | icon-only actions                           | `icon`, `label`, `onPress`                                            |
| `Card`                                                                            | a plain surface                             | `padding`                                                             |
| `Divider`                                                                         | separating rows                             |                                                                       |
| `Row`, `Column`, `Center`                                                         | layout                                      | `spacing`, `alignItems`, `justifyContent`, `flex`, `wrap`             |
| `ResponsiveRow`                                                                   | a row that stacks on phones                 |                                                                       |
| `ScrollableColumn`                                                                | a scrolling region                          | `spacing`                                                             |
| `PageLayout`                                                                      | every screen                                | `hasNaturalHeight` (scrolls), `spacing`                               |

## Hooks

| Name                                                  | Use when                                                                                                                         |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `useIsSmallScreen`, `useIsMobile`, `useIsLargeScreen` | below 900 / below 600 / from 1200                                                                                                |
| `useOpen`                                             | dialog state                                                                                                                     |
| `useDebouncedValue`, `useMinLoadingDuration`          | timing                                                                                                                           |
| `useUndoableAction`                                   | optimistic delete with undo                                                                                                      |
| `useReducedMotion`                                    | before any animation                                                                                                             |
| `usePress`                                            | your own pressable shrinking like `Button` (`'control'`) or `ClickableCard` (`'card'`); a row uses `getPressTint(theme)` instead |
| `useInsets`                                           | safe-area padding                                                                                                                |
| `useBackLayer`, `leaveBackLayers`                     | phone Back closes what is open                                                                                                   |
| `useTilt`                                             | a card leaning in 3D on drag                                                                                                     |
| `isNavItemActive`, `findActiveItem`                   | custom navigation                                                                                                                |

## Shell

| Name                                                                                      | Use when                                      | Key props                                                                                                                                                 |
| ----------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppShell`                                                                                | framing the app, with any router              | `navigation { sidebar, drawer?, bottom }`, `pathname`, `onNavigate`, `sidebar`, `headerEnd`, `showCreateButton`, `createButtonProps`, `showTitleOnMobile` |
| `usePageHeader`                                                                           | screen title                                  | `(title, breadcrumbs?)`                                                                                                                                   |
| `usePrimaryAction`                                                                        | the screen's create action                    | `(fn \| null)`                                                                                                                                            |
| `useNavBarActions`, `useNavBarCenter`                                                     | header controls                               | `(node)`                                                                                                                                                  |
| `useBackAction`                                                                           | header back button                            | `(fn \| null)`                                                                                                                                            |
| `useDrawer`                                                                               | opening the drawer yourself                   | `openDrawer`                                                                                                                                              |
| `SideSheet`                                                                               | something to look at beside the page (a file) | `isOpen`, `onClose`, `onOpen` (edge swipe), `title`, `subtitle`, `footer`, `isFullScreen`                                                                 |
| `AppHeader`, `BottomNav`, `Sidebar`, `Drawer`, `PageHeaderProvider`, `usePageHeaderState` | custom shells only                            |                                                                                                                                                           |
| `useSidebar`                                                                              | slot content reacting to collapse             |                                                                                                                                                           |
| `SidebarFooterButton`                                                                     | an action in the side panel's footer          | `icon`, `label`                                                                                                                                           |
| `BrandLogo`                                                                               | icon and wordmark                             | `icon`, `name`, `showWordmark`                                                                                                                            |
| `ThemeToggleButton`                                                                       | a theme switch outside the header             |                                                                                                                                                           |

`NavItem`: `{ title, icon, activeIcon?, route, badge?, matchPrefix? }`.
`NavSection`: `{ id, title?, icon?, collapsible?, pinned?, items }`. On the wide side panel, title + icon =
collapsible group with a row as its header; title + `collapsible` = small title with an arrow that opens
and closes the section; title alone = small title.

On phones the drawer also opens with a sideways swipe that starts 20 to 64 points in from the start
edge (the edge itself is left to the system back gesture), and drags closed toward the start.

### expo-router

```tsx
// app/_layout.tsx, inside SafeAreaProvider and AppThemeProvider
const pathname = usePathname();

<AppShell
  navigation={navigation}
  pathname={pathname}
  onNavigate={route => router.navigate(route as Href)}
>
  <Stack screenOptions={{ headerShown: false }} />
</AppShell>;
```

Header slots follow the latest mounted screen and return to the one below when it leaves, which
suits `Stack`. A navigator that keeps sibling screens mounted (`Tabs`) needs the hooks inside a
component rendered only while `useIsFocused()` is true. The shell handles safe areas: drop your own
top padding.

## Dialogs

Render dialogs only while open. Dialogs draw above toasts. A bottom sheet closes when its handle is
dragged down or flicked, through `closeDialog`.

| Name                                       | Use when                        | Key props                                                                                            |
| ------------------------------------------ | ------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `AppDialog`                                | sheet below 900, dialog above   | `isOpen`, `closeDialog`, `title`, `forceDialog`, `maxWidth`                                          |
| `DialogContent`, `DialogActions`           | its body and buttons            |                                                                                                      |
| `useDialogActionStyle`, `useDialogVariant` | sizing buttons in a sheet       | `useDialogActionStyle(isPrimary)`                                                                    |
| `ConfirmDialog`                            | confirmations                   | `title`, `description`, `onConfirm`, `confirmLabel`, `confirmColor`                                  |
| `SettingsDialog`                           | an app\'s settings, in sections | `title`, `sections` (`id`, `label`, `icon`, `content`), `initialSection`; icons from `settingsIcons` |

## Inputs (`/native`, controlled)

Fields take `label`, `error`, `helperText`, `containerStyle`, `size` (`small` for dense forms).

| Name                                   | Use when                                  | Key props                                                                                                                     |
| -------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Input`                                | free text                                 | RN `TextInput` props, `startAdornment`, `endAdornment`                                                                        |
| `NumberInput`                          | numbers, up to 2 decimals                 | `value: number \| null`, `onChange`, `thousandSeparators`                                                                     |
| `SelectInput`                          | one of a list                             | `value`, `onChange`, `options` or `groups`, `presentation` (`sheet` / `dropdown`), `variant` (`field` / `text`), `searchable` |
| `LanguageSelect`                       | the language menu in settings, with flags | `label`, `value`, `languages` (`code`, `label`, `flag`), `onChange`                                                           |
| `SwitchInput`                          | on/off                                    | `label`, `helper`, `value`, `onChange`                                                                                        |
| `ToggleGroup`                          | 2–4 form choices                          | `options`, `value`, `onChange`                                                                                                |
| `SegmentedToggle`                      | view switch                               | `options` (`icon?`, `iconOnly?`), `value`, `onChange`, `equalWidth`                                                           |
| `MultiSelectChip`, `buildGroupedItems` | multi-value filter                        | `items`, `selectedIds`, `onChange`                                                                                            |
| `IconPickerInput`                      | storing an icon name                      | `icons`, `value`, `onChange`                                                                                                  |
| `DateInput`                            | date or month                             | `value` (`YYYY-MM-DD`), `monthYearOnly`, `minDate`, `maxDate`, `formatValue`                                                  |
| `MonthSelector`, `DaySelector`         | stepping through periods                  | `value`, `onChange`, `formatLabel`                                                                                            |

Month and weekday names follow the device locale; pass the formatters to follow the app's language.
`NumberInput`'s keyboard has no minus key on iOS: override `keyboardType` for negatives.

## Forms (`/native/forms`)

All take `name`, `required`, `rules`, inside a `FormProvider`.

| Name                            | Use when                                                                 |
| ------------------------------- | ------------------------------------------------------------------------ |
| `TextInput`                     | text or number (`type="number"`)                                         |
| `RHFSelect`, `RHFGroupedSelect` | dropdowns                                                                |
| `RHFSwitch`                     | boolean                                                                  |
| `RHFToggleGroup`                | 2–4 choices                                                              |
| `RHFIconPicker`                 | icon name                                                                |
| `RHFDatePicker`                 | date string                                                              |
| `FormDialog`                    | create / edit popup; `onSubmit` may return `false` or throw to stay open |

## UI

| Name                                                | Use when                        | Key props                                                                                                         |
| --------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `EmptyState`                                        | no data                         | `icon`, `title`, `description`, `action` (`buttonProps`), `isMuted`, `variant`, `onDropFiles` (web on a computer) |
| `ErrorState`                                        | loading failed                  | `message`, `onRetry`                                                                                              |
| `ErrorBoundary`, `ErrorFallback`                    | crashes                         | `fallback`, `onError`, `onReload`                                                                                 |
| `Skeleton`                                          | one loading shape               | `width`, `height`, `radius` (theme name or number; `pill` on a square: circle)                                    |
| `ListSkeleton`, `CardGridSkeleton`                  | loading                         | `rows` / `count`, `columns`                                                                                       |
| `LoadingScreen`, `PulseIcon`                        | app boot                        | `icon`, `caption`                                                                                                 |
| `SnackbarProvider`, `useSnackbar`                   | toasts                          | `alertSuccess`, `alertError`, `alertWarning`, `alertInfo`                                                         |
| `UndoSnackbar`                                      | undo                            | `open`, `actionKey`, `message`, `onUndo`, `onExpire`, `bottomOffset`                                              |
| `IconFrame`                                         | tinted or raised tile           | `icon`, `color`, `size`, `variant`                                                                                |
| `ListRow`                                           | one row                         | `title`, `subtitle`, `icon`, `value`, `onPress`, `endAction`                                                      |
| `SectionCard`, `ViewAllLink`                        | titled section                  | `title`, `action` / `onPress`                                                                                     |
| `CardGrid`, `ClickableCard`                         | entity cards                    | `columns` / `onPress`, `action`, `accentColor`, `isHighlighted`                                                   |
| `AddTile`                                           | dashed add tile or bar          | `label`, `onPress`, `variant`, `description`, `icon`                                                              |
| `AccountMenu`                                       | the signed-in user              | `name`, `email`, `photoUri`, `badge`, `items`, `isCompact`                                                        |
| `ActionMenu`, `MenuTriggerButton`                   | overflow actions                | `open`, `onClose`, `items`                                                                                        |
| `SettingsGroup`, `SettingsRow`, `ExpandableSection` | settings                        | `title`, `label`, `helper`                                                                                        |
| `FilterChips`, `QuickPickChip`, `MetricChip`        | chips                           |                                                                                                                   |
| `InfoTooltip`                                       | "?" explanation                 | `content`                                                                                                         |
| `ActionFab`                                         | floating create button          | `onPress` or `actions`, `buttonProps`                                                                             |
| `SwipeToDelete`                                     | swipe shortcut                  | `onDelete`, `opensConfirmation` (when `onDelete` asks first)                                                      |
| `RollingNumber`                                     | a figure that changes on screen | `text` (already formatted), text props                                                                            |
| `RowEntrance`                                       | a just-added row                | `isNew`, a stable `key`                                                                                           |
| `SlideOnChange`                                     | stepping through months         | `position` (a number that grows ahead)                                                                            |
| `Avatar`                                            | a person's photo                | `uri`, `name`, `icon`, `color`, `size`, `isHighlighted`                                                           |
| `EditableText`                                      | edit text in place              | `value`, `onChange`, `placeholder`, `variant`, `weight`, `maxLength`, `showPencil`                                |
| `EditDeleteButtons`                                 | pencil and bin on a card        | `onDelete`, `onEdit`, `editLabel`, `deleteLabel`, `disabled`                                                      |
| `FileDropZone`                                      | add files                       | `onPick`, `onDropFiles` (web), `title`, `hint`, `note`, `buttonLabel`                                             |

`SnackbarProvider`, `UndoSnackbar`, `ActionFab`, `LoadingScreen` and `ErrorFallback` position
against their parent: place them at the app or screen root, not inside scrolling content.

## Not in this package

Charts, file and image pickers, tables. Anything that knows a domain or an API belongs in the app.

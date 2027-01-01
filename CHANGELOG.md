# Changelog

Newest first. One entry per release, saying what was added, changed or fixed and why. Work that is
not released yet goes under "Unreleased". Entries up to 0.5.2 were written afterwards from git
history; where no reason was recorded, none is given.

## 0.24.0 (2027-01-01)

- Added: the phone's Back closes what is open on web too, one thing per press, instead of leaving the
  page. `AppDialog` (and its sheet, `ConfirmDialog`, `FormDialog`, `SettingsDialog`, the icon picker),
  `ActionMenu`, `AccountMenu`, `MonthSelector`, `RHFDatePicker`, `MultiSelectChip`, every select field,
  `LanguageSelect` and the phone sidebar do it by themselves. `useBackLayer` and `leaveBackLayers` are
  now in `/hooks` for an app's own views, as on native. Why: native had this since 0.12.0, and in Lyra
  on a phone Back with a sheet open left the page.
- Changed: on Android, Back is taken with the browser's `CloseWatcher` instead of an extra history
  entry (web, and native in a browser). Why: Chrome skips entries a page adds right after a Back with no
  tap between, so a second Back (a dialog over a sheet, step 3 to step 1) left the page.
- Fixed: where the history entry is still used, an address the app replaces while something is open
  (a filter kept in the URL) stays after closing, and Back works after a reload with something open.

## 0.23.0 (2026-12-27)

- Changed: `SwipeToDelete` (web and native) follows the finger all the way, grows its bin once
  letting go will delete, and deletes on a quick flick. The row then slides out and its gap closes
  before `onDelete` runs. Pass `opensConfirmation` when `onDelete` opens a dialog, so the row returns
  to its place instead. Why: the row stopped at 150px while deleting needed 200px, so the last part
  of the drag moved nothing, and the row snapped back before it was deleted.
- Added: `RollingNumber` (web and native), a formatted number whose changed digits roll. Why: Lyra's
  balance counted up from zero on every change, which showed a wrong figure for a moment.
- Added: `RowEntrance` (web and native), which opens a place in a list for a row the user just added.
- Added: `SlideOnChange` (web and native), which slides content in from the side it comes from when
  stepping through months or days.
- Added: bottom sheets (`AppDialog` below 900, and everything built on it) can be dragged down and
  flicked closed (web and native). The sheet follows the finger, can be caught mid-motion, resists a
  pull up, and springs back or closes depending on distance and speed. On web a touch drags from
  anywhere the content is not scrolling, and a mouse from the handle; on native, from the handle.
  Closing calls `closeDialog`, like a tap outside, and a sheet the app keeps open springs back. Why:
  the handle was drawn but did nothing.
- Changed: **a visible change in every app.** A press now answers at once (web and native). Buttons and
  icon buttons shrink to 96% and `ClickableCard` to 98%, slightly darker, and pop back when let go.
  Rows (`ListRow`, menu items, sidebar rows, collapsible headers, native option lists) tint with the
  primary color. On web every other pressable dims to 70%. With reduced motion nothing shrinks. This
  replaces MUI's ripple, which is off through the theme; keyboard focus, which the ripple also drew,
  is an outline. To bring the ripple back, pass `themeOptions` with
  `components.MuiButtonBase.defaultProps.disableRipple: false`. Why: Or liked it in the demo page and
  wants it in every app.
- Added: `pressStyles` (`control`, `card`, `row`) and `pressTransition` on web, and `usePress` and
  `getPressTint` on native, to give an app's own pressable the same answer.

## 0.22.1 (2026-12-27)

- Changed: each release now carries the built package, `myui.tgz`, and every app installs that file by
  its URL (see the README). Releases no longer publish to GitHub Packages; versions already there stay.
  Components are unchanged. Why: a git install downloads the source and all of MyUI's tooling and builds
  it in every app, and GitHub Packages needs a token on every machine and host even for a public package.

## 0.22.0 (2026-12-27)

- Added: `NavSection` takes `collapsible` (web and native). On the wide sidebar, a titled section
  without an icon keeps its small title and gets an arrow that opens and closes it, as in the phone
  drawer. It starts closed and opens for the current page, like a group with an icon, and its items
  line up with the other sections. Why: Or wants Lyra's Manage and Admin to look like the Plan and
  Growth titles and still collapse.

## 0.21.1 (2026-12-22)

- Fixed: the web phone drawer no longer flashes fully open when a swipe is let go. A part-way swipe
  now slides back from where the finger let go, a swipe that closes it slides out from there, and a
  swipe that opens it slides on from there. Why: MUI's `Slide` measures the drawer with its
  position cleared before sliding, and the browser started every slide from fully open (Lyra on
  Android: the drawer snapped open for a moment, then vanished). Native: its drawer has its own
  swipe code and never did this.
- Changed: the phone drawer is 246 wide, down from 255 (web and native, new `sizes.drawerWidth`).
  The desktop sidebar stays 255. Why: Or wants it a little narrower; 246 still keeps Lyra's
  "Terms of Service • Privacy Policy" row on one line in English (its longest language).

## 0.21.0 (2026-12-22)

- Added: `SettingsDialog` (web and native), Lyra's settings window: sections at the side with the
  chosen one beside them, at a fixed height; on phones a bottom sheet with the sections as tabs.
  Apps pass the sections; native also exports `settingsIcons`, Lyra's section icons. Why: Terra and
  Polaris each rebuilt it, while Vesta and Gemma had one flat list, so no two apps' settings looked
  alike.
- Added: `LanguageSelect` (web and native), Lyra's language menu with flags, for a `SettingsRow`.
  Flags are built in for English (`GB`) and Hebrew (`IL`). Why: the apps used a two-way toggle.
- Fixed: native `AppDialog` centers its title on the close button. Why: the title sat 8 points lower;
  Lyra and the web version line them up.

## 0.20.1 (2026-12-22)

- Changed: `SegmentedToggle` (web and native) is a rounded rectangle, not a pill: the track has a
  12 radius and the highlight and options 8. Why: Lyra's segmented controls use those radii
  (DESIGN_GUIDELINES), and Or wants the icon view switch less round.

## 0.20.0 (2026-12-22)

- Added: web `SegmentedToggle` options take `icon` and `iconOnly`, as native's already did. An
  icon-only option shows just the icon, keeps its label as the accessible name and tooltip, and is
  a square segment (web and native). Any number of options. Why: Polaris (cards, grid, list) and
  Terra (timeline, list) each built their own icon view switch.

## 0.19.0 (2026-12-22)

- Added: `EmptyState` (web and native) takes `onDropFiles`: the whole panel becomes a drop area for
  files, with `FileDropZone`'s 2px dashed outline that turns primary while files are dragged over
  it. Computers only (a mouse or trackpad); on a phone or tablet it keeps the plain look. Why:
  Terra's empty sections offer "Upload a file" and "Enter by hand", and Or wants files dropped
  straight on them, without a second drop box. `FileDropZone` now shares the same drop handling.

## 0.18.1 (2026-12-20)

- Fixed: a date picker, popper or other "close on outside tap" popup opened inside `AppDialog` or
  `FormDialog` now closes when you tap elsewhere in the dialog. Why: the dialog stopped every click
  with React's `stopPropagation`, which also stops the browser event, so the popup's document
  listener never heard the tap (Lyra's recurring date pills stayed open and stacked). The dialog,
  `ActionMenu`, `MenuTriggerButton`, `InfoTooltip`, `EditDeleteButtons`, `FileDropZone` and a
  clickable `MetricChip` now keep the click from the card around them but let the page see it.
  Native: no change needed, its dialogs never stopped taps.
- Fixed: the date calendar (date pickers, `DaySelector`) fits the month: a five-week month no longer
  leaves an empty band under the days. Why: MUI keeps room for six weeks. Native: its calendar
  already sizes to the month.

- Fixed: number fields no longer show the browser's up/down arrows. Why: they clashed with the design
  (Lyra's amount field). Native: its fields never had them.

- Fixed: `FormDialog` keeps its buttons in view: the fields scroll, the actions stay. A child can
  scroll alone (a `ScrollableColumn` with `flex: 1, minHeight: 0`) while fields above it stay put.
  Why: a long form scrolled the whole dialog, buttons included. Native already worked this way.

- Fixed: `ScrollableColumn` scrolls its rows instead of squeezing them into each other when it is
  shorter than its content. Why: in a form that scrolls only part of its fields, the fields
  overlapped. Native: a ScrollView never squeezes its content.

- Added: number fields (`TextInput type="number"`, native `NumberInput`) have their own up and down
  arrows, styled with the theme and greyed out at `min`/`max`. They step by
  `slotProps.htmlInput.step` (native: `step`), or 1. Holding an arrow keeps stepping, slowly at
  first, then faster up to a top speed (shared `usePressRepeat`). Turn them off with `stepper={false}`. New
  labels: `increase`, `decrease`. Why: the browser's arrows were hidden for clashing with the
  design, but stepping is still useful.

## 0.18.0 (2026-12-20)

Lyra moves its day selector, swipe-to-delete and edit/delete buttons to MyUI.

- Added: `EditDeleteButtons` (web and native), the pencil and bin at the end of a card or row. Their
  clicks never reach the card. Why: Lyra's budget cards and account cards; generic.
- Changed: `SwipeToDelete` takes Lyra's look on web and native: its red is `#ef4444` in both color
  modes (was `error.main`), with white text at 11. On the web the action is centered with
  `py: 1.5`.
- Fixed: `DaySelector` opens its calendar as a menu under the date on every screen, on web and
  native. It was a full-screen dialog on phones (the web's responsive `DatePicker`, native's
  `CalendarDialog`). On the web it now uses `DesktopDatePicker`, so an app's `MuiDatePicker` theme
  defaults (Lyra hides the day grid there for its month pickers) no longer empty its calendar.
- Changed: `DaySelector` takes Lyra's look: 20 radius (was a full pill), `px: 1, py: 0.25`, and the
  calendar icon at 13 in a 40 box in the icon-button grey.

## 0.17.0 (2026-12-19)

Lyra moves its trend badge, quick-pick pills and month selector to MyUI. MyUI takes Lyra's look,
which is the baseline.

- Changed: `MetricChip` tint is 9.4% (Lyra's `${color}18`), was 12%, on web and native. On the web a
  chip with a `tooltip` and no `onClick` keeps its clicks, as it already does on native, so tapping
  it never opens the card it sits in.
- Changed: `QuickPickChip` keeps its size on touch screens. Only the pressable area grows to about 40
  (an invisible `::after` on the web, `hitSlop` on native). Why: Lyra's pills don't grow; DECISIONS
  #12.
- Changed: `MonthSelector` is at least 160 wide (was 180). Its label is compact (radius 4, `py: 0.25`)
  with the pressable area grown to about 40 on touch screens; on native, `hitSlop`.
- Changed (web only): in the `MonthSelector` grid the selected month is outlined in the primary color
  (was filled), and months are bold with `py: 1.25`. Why: Lyra's look. Native keeps its calendar
  grid, which the date pickers share and where the outline already marks the current month.

## 0.16.0 (2026-12-19)

Lyra moves its dialogs, confirmations, form fields and layout containers to MyUI. Where MyUI had
drifted from Lyra's look, it goes back to Lyra's, which is the baseline. Screenshots of 9 Lyra
dialogs and 3 confirmations match pixel for pixel, on desktop and phone, in English light and
Hebrew dark.

- Changed: `AppDialog` (web) has a 12px radius again (was 20) and no focus outline. The title row
  aligns to the bottom, the close button is mid grey (`grey.500`), and the fade takes 250ms. Buttons
  in the phone sheet are taller (`py: 1.25`). Native matches: row radius, header aligned to the
  bottom, the same close color. Why: Lyra's dialogs look this way.
- Changed: `ConfirmDialog` has no warning icon by default (pass `titleIcon` for one). It uses the
  default `DialogContent` padding, and its buttons sit in a `Row` with spacing 1, `px: 2, pb: 1`.
  Native shows no default icon either. Why: Lyra's confirmations look this way.
- Changed: `TextInput` is wrapped in a `Column` again (spacing 0.5, at least half the width when
  `fullWidth`), as Lyra's was. Why: Lyra's form rows are laid out around it.
- Changed: `RHFSelect` with `fullWidth` gets `flex: 1, minWidth: 0`, so two selects share a row.
- Changed: `RHFDatePicker` labels with `InputLabel` (was `FormLabel`) and is at least half the row
  wide. Added: `open`, `onOpen` and `onClose` to control the calendar from outside.
- Changed: toggle groups (web `ToggleGroup` and `RHFToggleGroup`, native `ToggleGroup`) move the thumb in 220ms. On
  the web an option is at least 118 wide from `sm` and no longer grows to 40 high on touch screens;
  native no longer forces a 40 height. Why: Lyra's toggles look this way; they sit in dense forms.
- Fixed: a plain `sx` object on `ScrollableColumn` replaces its defaults key by key. Before, `pr: 0`
  lost to the default `md` padding, so Lyra's category grid came out 8px narrower.
- Fixed: formatting in `tests/native/sheetsAndText.test.tsx`.

## 0.15.0 (2026-12-19)

- Added: `AddTile` (web and native), a dashed "add one" tile or full-width bar that sits inside the
  list or grid it adds to. Why: management screens need one consistent add affordance that is not a
  page-level button.
- Added: web `ToggleGroup`, the controlled sliding toggle (native already had it). `RHFToggleGroup`
  now wraps it. Why: switching a view needs the same slide without a form.
- Added: `IconFrame` `variant="raised"`, `ClickableCard` `isHighlighted`, `EmptyState` `align="start"`
  and an optional `icon` (web and native). Defaults are unchanged. Why: mark the primary entity
  without enlarging it, a compact invitation panel, and raised tiles for flat lists.

## 0.14.0 (2026-12-19)

- Added: `useTilt` (web and native) leans an element in 3D toward the mouse and, on touch, follows
  a press and drag, then settles it back, with `TILT_PERSPECTIVE` for its parent. Options:
  `hoverDegrees`, `dragDegrees`, `pressedScale`, `isDraggable` (off leaves touches to the page so
  it still scrolls), `hoverScope` (`window` or `element`) and `isDisabled`; reduced motion turns it
  off. On the web it writes the transform straight to the element, so it never re-renders; native
  returns a `style` for the view that tilts and `handlers` for its still parent, and always tilts
  as `hoverScope: 'element'`, because a view only hears the mouse while it is over it. Why: Lyra's
  premium card already tilted this way, and its landing page phone should move the same.

## 0.13.1 (2026-12-19)

- Added: `fill="paper"` on `Input`, `SelectInput`, `DateInput` and the other picker fields draws the
  box on the card surface instead of the tinted field fill. Why: Terra's add-health-record form
  puts bordered white fields on the page, with their labels above them.

## 0.13.0 (2026-12-18)

- Added: `SideSheet` (native), a panel that slides in from the reading start over the page, with a
  title, a second line, a close button, an optional footer and a full-screen mode. It closes on
  the backdrop, Back and a drag toward its edge, and the page under it keeps its scroll position.
  It shares the drawer's slide and drag (now in `shell/drawerMotion.ts`). Why: Or wants the
  original of a file under review beside the values, never in a bottom sheet.
- Added: `SideSheet` takes `onOpen`. While it is given, the swipe from just inside the start edge
  opens this sheet instead of the shell's drawer (through `useDrawer().claimEdgeSwipe`), with the
  same gap left to Android's back gesture. Why: Or wants to swipe the file in and out with a finger.
- Added: `DateInput` takes `variant="text"`, like `SelectInput`: the date shows as plain text until
  pressed. Both take `textAppearance` (`variant`, `weight`, `color`) for how that text looks, such as
  a value in a line or a form. Why: values are plain text until tapped, with no outlined boxes.
- Added: `SelectInput` takes `searchable` (with `presentation="dropdown"`): a box at the top of the
  menu narrows the list as you type. Why: long lists such as insurers stay a menu under the field.
- Added: `SegmentedToggle` options take `icon`, and `iconOnly` to show only the icon with the label as
  the accessible name. Why: the timeline and list switch on a phone.

## 0.12.1 (2026-12-18)

- Fixed: on the web a phone sheet (`AppDialog` on a small screen, and the `ActionMenu` sheet) capped
  itself at 92% of its own height, so its last 8% was cut off and a strip of the page showed below
  it. The cap now sits on the sheet's frame, measured against the screen. The sheet's bottom padding
  is a little smaller. Why: Or saw a gap under the one-item menu sheet on his phone.

## 0.12.0 (2026-12-17)

- Added: `useBackLayer(active, back)` and `leaveBackLayers(then)` (native entry). While a view
  inside a page is open (a form's later step, an expanded row, an editor), the phone's Back calls
  `back` instead of leaving the page, one layer per press, newest first. On native it adds an
  Android `BackHandler` listener; on the web (Chrome on Android) one shared stack keeps a single
  extra history entry while anything is open. Leave a page from the app with `leaveBackLayers` so
  that entry goes first. Why: Or wants Back to step back one level everywhere, never to drop out of
  a form from step 3.
- Changed: `ActionMenu`, `AppDialog` (and its sheet), the field dropdowns of `SelectInput` and
  `DateInput`, and the native `Drawer` now close on Back on the web too. Native already did, through
  `Modal`.

## 0.11.0 (2026-12-17)

- Added: the native phone drawer (`AppShell`, `Drawer`) can be swiped. A sideways swipe from just
  inside the start edge opens it, and dragging the open drawer back toward the start follows the
  finger and closes it past a third of its width or on a flick; otherwise it slides back open.
  Taps, vertical scrolls and the drawer's own rows still work. Built on React Native's
  `PanResponder`, with no new dependency. Why: the web sidebar is already swipeable (MUI's
  `SwipeableDrawer`) and Or wanted the same on phones in native apps.
- The open zone leaves the outer 20 points of the start edge to the system: Android's back gesture
  and a phone browser's back swipe own the edge. See `DECISIONS.md`.

## 0.10.0 (2026-12-17)

Lyra is moving its own copies of these components to MyUI. Where MyUI had drifted from Lyra's look,
it now matches Lyra again. Why: Lyra is the design baseline.

- Changed: `ErrorFallback` (web and native) uses Lyra's crash page styling: a larger title with a
  soft glow in the brand color, a larger description, and a reload button of normal height with a
  glow shadow. On web the button is a gradient from `primary.dark` to `primary.main` and lifts on
  hover; native uses `primary.dark`, because React Native has no gradient without an extra package.
- Changed: `LoadingScreen` (web and native) shows its caption in `primary.light` at 65%, as Lyra
  does, instead of `text.secondary`.
- Changed: web `InfoTooltip` opens a slate bubble (12 corners, faint border) instead of the regular
  near-black tooltip, as Lyra does. Native still explains in a small dialog.
- Changed: `MenuTriggerButton` (web and native) is 32 instead of 40, as in Lyra's cards, and still
  reacts to presses across 40.
- Changed: `UndoSnackbar` (web and native) has Lyra's 12 vertical padding instead of 8.
- Changed: the `page` `EmptyState` (web and native) has 8 corners, as in Lyra, instead of the card's 16.
- Added: `EmptyState`'s `action` and `ActionFab` (web and native) take `buttonProps`, extra props of
  the button. Why: Lyra's guided tour finds those buttons by a `data-*` attribute.
- Added: tokens `sizes.menuTrigger` (32) and `infoTooltipColors`.

## 0.9.0 (2026-12-17)

- Added: `Skeleton` (web and native), one loading shape with `width`, `height` and `radius` (a
  theme radius name or a number; `pill` on a square makes a circle). Apps build each page's
  skeleton from it inside the page's own layout. Every skeleton pulses in step and stops under
  reduced motion; it is hidden from screen readers, so the region holding it is labelled as
  loading. Why: `ListSkeleton` and `CardGridSkeleton` only fit lists and card grids, and a page
  whose skeleton has its real shape doesn't jump when the data arrives.

## 0.8.2 (2026-12-17)

- Changed: `SegmentedToggle` options (web and native) are at least 72 wide. Why: a two-letter label
  made a small round option beside long ones.
- Added: native `DateInput` takes `presentation="dropdown"`: the calendar opens as a menu under the
  field, like the web date picker. The default stays a dialog. Why: apps want one look on the web.
- Added: `EditableText` (web and native) takes `showPencil`; `false` leaves no gap for the pencil and
  underlines on hover. Why: in dense tables the reserved space looked like a hole.
- Added: native `SelectInput` takes `variant="text"`, showing the value as plain text until pressed.
  Why: editing in place without boxes. Web selects have MUI's own variants and are unchanged.
- Added: native fields (`Input`, `SelectInput`, `DateInput` and what builds on them) take
  `size="small"`: a 38 point box, smaller text and the label above. Why: web fields already had it,
  and dense forms need it. Web is unchanged.
- Added: `usePageHeader` (web and native) takes `breadcrumbs`, shown in the top bar as quiet links
  before the bold title. Why: add and upload screens need a way back to their section.
- Added: `SegmentedToggle` (web and native) takes `equalWidth`, making every option as wide as the
  longest. Why: a two-name switch looked lopsided.
- Changed: `SegmentedToggle` (web and native) is pill-shaped. Why: the corners looked too square.

## 0.8.1 (2026-12-17)

- Changed: the native app frame's own controls (menu, close, back, collapse, section arrows, theme,
  "+") use the Material icons web uses. Icons an app passes in are not affected. Why: Lyra is the
  design baseline, and the Ionicons versions looked different.

## 0.8.0 (2026-12-16)

- Changed: the app frame (`AppLayout` on web, `AppShell` on native) matches Lyra's current design.
  The top bar is 54px, the theme button 36px, the collapsed sidebar shows a 40px logo without a line
  under it, the drawer's close button appears on phones only, and native menu rows use Lyra's icon
  and text sizes. Why: Lyra is the design baseline, and Lyra itself now uses this frame.
- Changed: the bottom bar's "+" grows in and out, and its slot closes when the page has nothing to
  create. Why: Lyra's bar never shows an empty gap.
- Changed: a sidebar group that is already open on the first paint is scrolled into view, and native
  scrolls opened groups into view too. Why: on a short window the active item was hidden.
- Added: `createButtonProps` (web and native), and `createLabel` / `createIcon` on web `AppLayout`.
  Why: Lyra's guided tour has to find the "+" button.
- Added: native `SidebarFooterButton`. Why: it existed on web only.
- **Breaking:** the token `sizes.headerHeight` is now `topBarHeight` (54) and `sidebarHeaderHeight`
  (56). Why: the two bars have different heights.

## 0.7.2 (2026-12-16)

- Changed: the native `AccountMenu` opens a small menu above itself, like the web one, instead of a
  dialog. Why: an app on react-native-web must look like Lyra's web menu.
- Changed: `SegmentedToggle` (web and native) slides its highlight to the chosen segment. Why: the
  jump looked abrupt.
- Changed: the `EditableText` field (web and native) stays where the text was. Why: the value moved
  to the end of the row on edit.

## 0.7.1 (2026-12-14)

- Changed: the `AccountMenu` badge (web and native) sits under the name, filled in the primary
  color. On web, hovering a cut-off name shows it in full. Why: beside the name it shortened the
  name, and the grey outline was too quiet.

## 0.7.0 (2026-12-14)

- Added: `AccountMenu` (web and native) takes `badge`, a short tag shown beside the name, such as
  a plan. It is hidden when compact, and native screen readers hear it after the name. Why: Lyra
  shows "Premium" next to the signed-in user.

## 0.6.0 (2026-12-13)

- **Breaking:** the package is now `@oreydelman/myui` (was `@orharush/myui`). Update the dependency
  key and every import. Why: `orharush` is a former username, and publishing to GitHub Packages
  failed because the scope did not match the repository owner.

## 0.5.2 (2026-12-12)

- Changed: `AccountMenu` (web and native) has a dimmer "Signed in as" label and a 40px avatar. Why:
  the label was too bright, and the avatar had to keep the size Lyra's menu used.

## 0.5.1 (2026-12-12)

- Fixed: types for the root import `@orharush/myui` resolve under TypeScript's `node` module
  resolution. Why: Lyra could not type-check against it.

## 0.5.0 (2026-12-12)

- Added: `AccountMenu` (web and native): the signed-in user's avatar and name, opening their email
  and actions. Why: moved out of Lyra's sidebar so other apps can use it.
- Added: `ActionMenu` takes a `header`, and its items take `hasDivider`.
- Added: built-in label `signedInAs`.

## 0.4.1 (2026-12-11)

- Fixed: native `FileDropZone` no longer puts a button inside a button on web.

## 0.4.0 (2026-12-11)

- Added: `Avatar`, `EditableText` and `FileDropZone` (web and native).

## 0.3.0 (2026-12-05)

- Added: native `SelectInput` takes `presentation="dropdown"`, which opens the list under the field.
- Fixed: `Input` no longer shows the browser's focus outline inside the field box on web.

## 0.2.0 (2026-11-28)

- Added: the React Native version (theme, layout, primitives, dialogs, inputs, forms, UI components,
  app shell) and its component index.
- Changed: source split into `src/core`, `src/web` and `src/native`.

## 0.1.0 (2026-11-28)

- First release: the web theme, layout, shell, dialogs, inputs, UI components, motion and hooks,
  extracted from Lyra.

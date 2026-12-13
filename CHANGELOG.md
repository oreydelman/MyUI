# Changelog

Newest first. One entry per release, saying what was added, changed or fixed and why. Work that is
not released yet goes under "Unreleased". Entries up to 0.5.2 were written afterwards from git
history; where no reason was recorded, none is given.

## Unreleased

- Added: `AddTile` (web and native), a dashed "add one" tile or full-width bar that sits inside the
  list or grid it adds to. Why: management screens need one consistent add affordance that is not a
  page-level button.
- Added: `CardStack` (web and native), cards stacked like a wallet with the first in full and the
  rest as strips. Why: a few payment cards should all be visible without scrolling or swiping.
  Native draws its gradients with `backgroundImage`, which React Native 0.88 supports, so the old
  "no gradients on native" note in DECISIONS.md no longer holds for this component.
- Added: web `ToggleGroup`, the controlled sliding toggle (native already had it). `RHFToggleGroup`
  now wraps it. Why: switching a view needs the same slide without a form.
- Added: `IconFrame` `variant="raised"`, `ClickableCard` `isHighlighted`, `EmptyState` `align="start"`
  and an optional `icon`. Why: mark the primary entity without enlarging it, a compact invitation
  panel, and raised tiles for flat lists.
- Changed: `MenuTriggerButton` is 44px on touch devices (web) and always on native, from the new
  `sizes.touchTargetComfortable`. Why: the 40px target was hard to hit on cards. Added `darken`,
  `lighten` and `fixedColors` to the native theme helpers.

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

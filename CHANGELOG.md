# Changelog

Newest first. One entry per release, saying what was added, changed or fixed and why. Work that is
not released yet goes under "Unreleased". Entries up to 0.5.2 were written afterwards from git
history; where no reason was recorded, none is given.

## Unreleased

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

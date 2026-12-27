# MyUI: working rules

Shared component library (`@oreydelman/myui`, public repo) for web and React Native. `DESIGN_GUIDELINES.md` is the design source of
truth; `DECISIONS.md` records where this package differs and why. The goal: any new app gets
Lyra's look easily, by passing a few props.

## Lyra is the design baseline

- MyUI shares Lyra's style. A component taken from Lyra keeps Lyra's design: sizes, spacing, colors,
  motion. Copy the current values from Lyra's code, don't redesign or approximate them.
- Where MyUI and Lyra look different, MyUI changes to match Lyra, on web and native.
- What may differ is what users don't see as a design change: real links, accessibility, reduced
  motion, touch targets. Record each such difference in `DECISIONS.md`.
- Don't invent design patterns; extract and generalize. Don't edit Lyra from a MyUI task unless the
  task is to switch Lyra to the MyUI version.

## What belongs in MyUI

A component goes in only when all four are true:

1. **No app words.** You can describe it without saying budget, bill, transaction or insurance.
2. **Two apps need it.** With one, it stays in that app until a second one needs it.
3. **It only displays.** It loads no data, calls no API and knows no app's pages. The app passes in
   the text, items and actions.
4. **Apps differ only by props or slots.** If it needs an "if this is Lyra" option, it is app-specific.

If unsure, keep it in the app: moving it here later is easy, taking it out breaks other apps. When
only part of a component is generic, take that part and leave a slot for the rest (the sidebar is
here; Lyra's workspace switcher goes in its `headerContent`).

| In MyUI                                    | Stays in the app                                |
| ------------------------------------------ | ----------------------------------------------- |
| Sidebar, top bar, bottom bar, page layout  | Which pages are in the menu, badge counts       |
| Dialogs, confirmations, form fields, menus | The transaction form, bill approval             |
| Empty, loading and error states, undo      | Budget and account cards, charts, import wizard |
| Account menu                               | Workspace switcher, notification bell           |

## Commands

- `npm run check` before every commit: lint, format check, types, tests, build, dist verification
- `npm run storybook`: verify visually in dark and light, LTR and RTL, both brands, at 360px, 900px
  and 1200px

## Component rules

- Defaults carry the design (spacing, radius, motion, state structure). Props override specifics:
  labels, icons, theme colors, actions, `sx`. Merge `sx` with `mergeSx`.
- Composition and slots over boolean flags. At 15+ props, split the component.
- Text comes from props or `useLabels()`. A new built-in string goes in `src/core/labels/defaultLabels.ts`
  with an English default. No i18n libraries.
- No hex colors outside a `theme/` folder. Use palette tokens and `alpha()`; accept entity colors as
  `ThemeColor` and resolve them with `resolveThemeColor`.
- Radii, sizes, durations and media queries come from `src/core/theme/tokens.ts`. Durations are
  150 / 200 / 300ms. Never `transition: 'all'`.
- Hover transforms go inside `media.canHover`. New animations respect `media.reducedMotion`.
- Touch targets are at least 40px (dense controls: at least on `media.coarsePointer`).
- RTL: write `sx` for left-to-right (the stylis plugin mirrors it). Branch on `theme.direction` only
  for inline styles, framer-motion, `anchorOrigin`, tooltip left/right and directional icons.
- Fully typed, no `any`. `forwardRef` on layout primitives, inputs and anything a Tooltip may wrap.
- Relative imports only. MUI is imported per path (`@mui/material/Button`).
- Every exported component and hook has a one-line JSDoc description and an `@example`.
- `const` arrow functions. Name functions by what they do.
- Almost no comments. Write one only when the code would be misread without it, and then say why, never
  what or how. The JSDoc on exported components and hooks is the exception.

## Platforms

`src/core` has no UI dependency. `src/web` and `src/native` use core and never each other. Put shared
logic and design values in core.

**Everything ships to both platforms, in the same release.** A new component, prop or behavior change
on web also lands on native, and the reverse, with the same name, props and behavior. Native in a
computer browser behaves like web on a computer (a menu stays a menu, not a dialog); phones may use a
bottom sheet. Run both before calling it done: a matching export does not show that it behaves the
same. Skip a platform only when Or says so, and record that in `CHANGELOG.md` and the component docs.

Native rules: React Native `Animated` and
`useReducedMotion`, `start` / `end` styles, `theme.direction` for transforms, `getDirectionProps` on
every root including each `Modal`. Native tests run on Jest (`npm run test:native`), where `render`
and `fireEvent` are awaited. Native docs go in `COMPONENTS_NATIVE.md`.

## Entry points and peers

Root, `/layout`, `/hooks`, `/dialogs`, `/inputs`, `/ui` may import **required peers only**.
`/theme` (provider), `/shell`, `/date`, `/motion` may use optional peers. Root-safe code must never
import from those four; shared contexts live in dependency-free modules
(e.g. `src/web/theme/colorModeContext.ts`). `npm run verify:dist` enforces this.

A new entry needs: `src/web/<name>/index.ts`, `tsup.config.ts`, `package.json` `exports`, and
`scripts/verify-dist.mjs`.

## Adding a component

1. Component file under the right folder, exported from that folder's `index.ts`
2. A story in `stories/`
3. At least a smoke test in `tests/`
4. A row in `COMPONENTS.md` and, if it answers a common need, in its decision guide
   (`tests/web/docs.test.ts` fails otherwise)

## Changelog

Every change consumers can notice gets a line in `CHANGELOG.md` in the same commit: what was added,
changed or fixed, and why. Mark breaking changes. It goes under "Unreleased"; releasing renames that
heading to the version and date. No release without an entry.

## Releasing

See the README. Tags are `vX.Y.Z` and must match `package.json`.

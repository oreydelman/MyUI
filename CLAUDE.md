# MyUI: working rules

Private component library (`@oreydelman/myui`) for web and React Native. `DESIGN_GUIDELINES.md` is the design source of
truth; `DECISIONS.md` records where this package differs and why. Lyra is the reference app: read it,
never modify it. Don't invent design patterns; extract and generalize.

## Scope

Generic, app-agnostic building blocks only. No domain concepts (transactions, budgets, tasks), no
API calls, no data-fetching libraries, no app routes.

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
- `const` arrow functions. Comments explain why, not what. Name functions by what they do.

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

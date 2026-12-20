export interface StepBounds {
  step?: number;
  min?: number;
  max?: number;
}

// Rounds to cents so 0.1 + 0.2 shows as 0.3.
const roundToCents = (value: number) => Math.round(value * 100) / 100;

const clamp = (value: number, { min, max }: StepBounds) =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

/** The value one step up (`1`) or down (`-1`), kept within the bounds. An empty field counts as 0. */
export const stepNumber = (value: number | null, direction: 1 | -1, bounds: StepBounds = {}) =>
  clamp(roundToCents((value ?? 0) + direction * (bounds.step ?? 1)), bounds);

/** False at a bound, where a step would change nothing. */
export const canStep = (value: number | null, direction: 1 | -1, bounds: StepBounds = {}) =>
  stepNumber(value, direction, bounds) !== value;

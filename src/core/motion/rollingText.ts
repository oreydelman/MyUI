export interface RollingCharacter {
  /** Counted from the end, so the ones digit stays the same digit when the number gets longer. */
  key: number;
  character: string;
  /** The digit's value, or null for a separator, sign or symbol. */
  digit: number | null;
}

// Invisible direction marks that `Intl` adds; the text is drawn left to right without them.
const DIRECTION_MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;

/** Splits already formatted text into the characters a rolling number draws. */
export const splitRollingText = (text: string): RollingCharacter[] => {
  const characters = [...text.replace(DIRECTION_MARKS, '')];

  return characters.map((character, index) => ({
    key: characters.length - index,
    character,
    digit: /^[0-9]$/.test(character) ? Number(character) : null,
  }));
};

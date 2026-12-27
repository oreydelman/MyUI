export interface RollingCharacter {
  key: number;
  character: string;
  digit: number | null;
}

const DIRECTION_MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;

export const splitRollingText = (text: string): RollingCharacter[] => {
  const characters = [...text.replace(DIRECTION_MARKS, '')];

  return characters.map((character, index) => ({
    key: characters.length - index,
    character,
    digit: /^[0-9]$/.test(character) ? Number(character) : null,
  }));
};

/**
 * Up to two initials from a name, for an avatar without a photo: "Dana Levi" → "DL", "דנה" → "ד".
 * Letters only, so "(Dana)" and emoji are skipped.
 */
export const initialsOf = (name: string | undefined): string => {
  if (!name) {
    return '';
  }

  const words = name
    .trim()
    .split(/\s+/)
    .filter(word => /\p{L}/u.test(word));
  const letter = (word: string) => word.match(/\p{L}/u)?.[0] ?? '';

  if (words.length === 0) {
    return '';
  }

  const first = letter(words[0]);
  const last = words.length > 1 ? letter(words[words.length - 1]) : '';

  return (first + last).toUpperCase();
};

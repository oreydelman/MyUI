import { splitRollingText } from '../../src/core/motion/rollingText';
import {
  getSwipeOffset,
  isSwipeArmed,
  shouldDeleteOnRelease,
} from '../../src/core/motion/swipeDelete';

describe('swipe to delete', () => {
  it.each([
    ['a long drag', { travel: 150, speed: 0 }, true],
    ['a short drag', { travel: 100, speed: 0 }, false],
    ['a flick', { travel: 50, speed: 0.6 }, true],
    ['a shaky tap', { travel: 10, speed: 0.9 }, false],
    ['a long drag pulled back', { travel: 200, speed: -0.5 }, false],
    ['a flick the wrong way', { travel: -60, speed: -0.8 }, false],
  ])('%s', (_, release, isDeleted) => {
    expect(shouldDeleteOnRelease({ ...release, rowWidth: 320 })).toBe(isDeleted);
  });

  it('follows the finger, resists the wrong way and waits for a measured row', () => {
    expect(getSwipeOffset(250)).toBe(250);
    expect(getSwipeOffset(-100)).toBe(-20);
    expect(isSwipeArmed(200, 0)).toBe(false);
  });
});

describe('splitRollingText', () => {
  it('drops direction marks and keys characters from the end', () => {
    expect(splitRollingText('\u200f-12\u200f₪')).toEqual([
      { key: 4, character: '-', digit: null },
      { key: 3, character: '1', digit: 1 },
      { key: 2, character: '2', digit: 2 },
      { key: 1, character: '₪', digit: null },
    ]);
  });
});

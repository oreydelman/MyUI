import { getSheetOffset, SHEET_DRAG, shouldCloseSheet } from '../../src/core/motion/sheetDrag';
import { getSpringState } from '../../src/core/motion/spring';

describe('getSpringState', () => {
  const start = { position: 100, velocity: 0.5 };

  it.each([0, 0.15])('leaves at the start position and speed, and arrives (bounce %d)', bounce => {
    const spring = { duration: 300, bounce };
    const first = getSpringState(spring, start, 0, 0);

    expect(first.position).toBeCloseTo(100);
    expect(first.velocity).toBeCloseTo(0.5);
    expect(getSpringState(spring, start, 0, 900).position).toBeCloseTo(0, 0);
  });

  it('overshoots only with bounce', () => {
    const lowest = (bounce: number) =>
      Math.min(
        ...Array.from(
          { length: 90 },
          (_, i) =>
            getSpringState({ duration: 300, bounce }, { position: 100, velocity: 0 }, 0, i * 10)
              .position
        )
      );

    expect(lowest(0)).toBeGreaterThanOrEqual(0);
    expect(lowest(0.15)).toBeLessThan(0);
  });
});

describe('sheet drag', () => {
  it('follows down and resists up, never past the limit', () => {
    expect(getSheetOffset(80)).toBe(80);
    expect(getSheetOffset(-40)).toBeGreaterThan(-40);
    expect(getSheetOffset(-5000)).toBeGreaterThan(-SHEET_DRAG.maxLift);
  });

  it.each([
    ['a long slow drag', 250, 0, true],
    ['a short slow drag', 100, 0, false],
    ['a short flick down', 40, 1, true],
    ['a long drag thrown back up', 250, -1, false],
  ])('%s', (_, offset, velocity, closes) => {
    expect(shouldCloseSheet({ offset, velocity, height: 400 })).toBe(closes);
  });
});

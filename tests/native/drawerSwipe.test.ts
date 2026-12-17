import {
  dragProgress,
  DRAWER_SWIPE,
  isCloseSwipe,
  isOpenSwipe,
  shouldCloseOnRelease,
} from '../../src/native/shell/drawerSwipe';

const screenWidth = 390;
const inZone = DRAWER_SWIPE.edgeGap + 10;

describe('drawer swipe', () => {
  it('opens on a sideways swipe toward the end from just inside the start edge', () => {
    expect(isOpenSwipe({ x0: inZone, dx: 30, dy: 4, isRtl: false, screenWidth })).toBe(true);
    expect(
      isOpenSwipe({ x0: screenWidth - inZone, dx: -30, dy: 4, isRtl: true, screenWidth })
    ).toBe(true);
  });

  it('leaves the edge itself to the system back gesture, and ignores the middle', () => {
    expect(isOpenSwipe({ x0: 5, dx: 30, dy: 0, isRtl: false, screenWidth })).toBe(false);
    expect(isOpenSwipe({ x0: 200, dx: 30, dy: 0, isRtl: false, screenWidth })).toBe(false);
    expect(isOpenSwipe({ x0: screenWidth - 5, dx: -30, dy: 0, isRtl: true, screenWidth })).toBe(
      false
    );
  });

  it('ignores taps, vertical scrolls and swipes toward the start', () => {
    expect(isOpenSwipe({ x0: inZone, dx: 6, dy: 0, isRtl: false, screenWidth })).toBe(false);
    expect(isOpenSwipe({ x0: inZone, dx: 20, dy: 30, isRtl: false, screenWidth })).toBe(false);
    expect(isOpenSwipe({ x0: inZone, dx: -30, dy: 0, isRtl: false, screenWidth })).toBe(false);
  });

  it('claims a drag back toward the start on the open drawer', () => {
    expect(isCloseSwipe({ dx: -30, dy: 2, isRtl: false })).toBe(true);
    expect(isCloseSwipe({ dx: 30, dy: 2, isRtl: true })).toBe(true);
    expect(isCloseSwipe({ dx: 30, dy: 2, isRtl: false })).toBe(false);
    expect(isCloseSwipe({ dx: -5, dy: 40, isRtl: false })).toBe(false);
  });

  it('follows the finger between open and shut', () => {
    expect(dragProgress({ dx: 0, isRtl: false, width: 300 })).toBe(1);
    expect(dragProgress({ dx: -150, isRtl: false, width: 300 })).toBe(0.5);
    expect(dragProgress({ dx: 150, isRtl: true, width: 300 })).toBe(0.5);
    expect(dragProgress({ dx: -400, isRtl: false, width: 300 })).toBe(0);
    expect(dragProgress({ dx: 40, isRtl: false, width: 300 })).toBe(1);
  });

  it('closes past a third of the width or on a flick, and otherwise slides back', () => {
    expect(shouldCloseOnRelease({ dx: -120, vx: 0, isRtl: false, width: 300 })).toBe(true);
    expect(shouldCloseOnRelease({ dx: -40, vx: -1, isRtl: false, width: 300 })).toBe(true);
    expect(shouldCloseOnRelease({ dx: 40, vx: 1, isRtl: true, width: 300 })).toBe(true);
    expect(shouldCloseOnRelease({ dx: -40, vx: 0, isRtl: false, width: 300 })).toBe(false);
  });
});

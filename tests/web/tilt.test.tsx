import { render } from '@testing-library/react';

import { addDragToTilt, tiltTowardPoint } from '../../src/core/hooks/tilt';
import { useTilt } from '../../src/web/hooks';

const TiltedCard = ({ isDisabled = false }: { isDisabled?: boolean }) => {
  const cardRef = useTilt({ isDisabled });

  return (
    <div data-testid="area">
      <div ref={cardRef} data-testid="card" />
    </div>
  );
};

const moveMouse = (clientX: number, clientY: number) => {
  const event = new MouseEvent('pointermove', { clientX, clientY, bubbles: true });

  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  window.dispatchEvent(event);
};

describe('tilt', () => {
  it('leans toward the point, the side under it coming forward', () => {
    expect(tiltTowardPoint(0.5, 0.5, 20)).toEqual({ x: -0, y: 0 });
    expect(tiltTowardPoint(1, 0, 20)).toEqual({ x: 20, y: 20 });
    expect(tiltTowardPoint(3, -2, 20)).toEqual({ x: 20, y: 20 });
  });

  it('adds each drag step and stops at the limit', () => {
    const tilt = addDragToTilt({ x: 0, y: 0 }, { x: 10, y: -10 }, 1, 40);

    expect(tilt).toEqual({ x: 10, y: 10 });
    expect(addDragToTilt(tilt, { x: 100, y: 0 }, 1, 40).y).toBe(40);
  });

  it('writes the tilt to the element when the mouse moves', () => {
    const { getByTestId } = render(<TiltedCard />);

    moveMouse(0, 0);

    expect(getByTestId('card').style.transform).toContain('rotateX(');
    expect(getByTestId('area').style.userSelect).toBe('none');
  });

  it('stays flat when disabled', () => {
    const { getByTestId } = render(<TiltedCard isDisabled />);

    moveMouse(0, 0);

    expect(getByTestId('card').style.transform).toBe('');
  });
});

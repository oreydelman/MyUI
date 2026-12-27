import { act, fireEvent, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';

import { Button } from '../../src/native/primitives';
import { ListRow } from '../../src/native/ui';
import { renderNative, setViewport } from './utils';

beforeEach(() => {
  jest.useFakeTimers();
  setViewport(390);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const settle = () => act(async () => jest.advanceTimersByTime(1000));

// The native driver animates outside React, so the tests read what was asked of it.
const spyOnMotion = () => ({
  timing: jest.spyOn(Animated, 'timing'),
  spring: jest.spyOn(Animated, 'spring'),
});

it('shrinks a pressed button and brings it back, keeping the press handlers', async () => {
  const { timing, spring } = spyOnMotion();
  const onPressIn = jest.fn();
  await renderNative(<Button label="Save" onPressIn={onPressIn} />);
  expect(spring).not.toHaveBeenCalled();

  await fireEvent(screen.getByRole('button'), 'pressIn');
  expect(onPressIn).toHaveBeenCalledTimes(1);
  expect(timing.mock.lastCall?.[1]).toMatchObject({ toValue: 0.96 });

  await fireEvent(screen.getByRole('button'), 'pressOut');
  expect(spring.mock.lastCall?.[1]).toMatchObject({ toValue: 1 });
});

it('brings back a button that turns off while pressed', async () => {
  const { spring } = spyOnMotion();
  const view = await renderNative(<Button label="Save" />);
  await fireEvent(screen.getByRole('button'), 'pressIn');
  await view.rerender(<Button label="Save" loading />);

  expect(spring.mock.lastCall?.[1]).toMatchObject({ toValue: 1 });
});

it('does not shrink with reduced motion', async () => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  const { timing } = spyOnMotion();
  await renderNative(<Button label="Save" />);
  await settle();
  await fireEvent(screen.getByRole('button'), 'pressIn');

  expect(timing).not.toHaveBeenCalled();
});

it('leaves a pressable row at its size', async () => {
  await renderNative(<ListRow title="Feed the cat" onPress={jest.fn()} />);
  await fireEvent(screen.getByRole('button'), 'pressIn');

  expect(StyleSheet.flatten(screen.getByRole('button').props.style).transform).toBeUndefined();
});

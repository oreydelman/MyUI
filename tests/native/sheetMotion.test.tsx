import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';

import { AppDialog } from '../../src/native/dialogs';
import { AppText } from '../../src/native/primitives';
import { renderNative, setViewport } from './utils';

beforeEach(() => setViewport(390));

const touchAt = (pageY: number, timestamp: number) => {
  const touch = {
    pageX: 0,
    pageY,
    startPageX: 0,
    startPageY: 100,
    startTimeStamp: 0,
    currentPageX: 0,
    currentPageY: pageY,
    currentTimeStamp: timestamp,
    previousPageX: 0,
    previousPageY: 100,
    previousTimeStamp: 0,
    touchActive: true,
  };

  return {
    nativeEvent: { touches: [touch], changedTouches: [touch], pageX: 0, pageY, timestamp },
    touchHistory: {
      touchBank: [touch],
      numberActiveTouches: 1,
      indexOfSingleActiveTouch: 0,
      mostRecentTimeStamp: timestamp,
    },
  };
};

const dragHandle = async (distance: number, { took = 1000, restedFor = 0 } = {}) => {
  const handle = screen.getByTestId('sheet-handle');
  await fireEvent(handle, 'responderGrant', touchAt(100, 0));
  await fireEvent(handle, 'responderMove', touchAt(100 + distance, took));
  await fireEvent(handle, 'responderRelease', touchAt(100 + distance, took + restedFor));
};

const renderSheet = async () => {
  const close = jest.fn();
  await renderNative(
    <AppDialog isOpen closeDialog={close} title="Share">
      <AppText>body</AppText>
    </AppDialog>
  );
  await act(async () => {
    await new Promise<void>(resolve => setTimeout(resolve, 300));
  });

  return close;
};

describe('dragging the bottom sheet', () => {
  it('closes when dragged far', async () => {
    const close = await renderSheet();
    await dragHandle(260);

    await waitFor(() => expect(close).toHaveBeenCalledTimes(1), { timeout: 2000 });
  });

  it('closes with a flick, but not when the finger rests before letting go', async () => {
    const close = await renderSheet();
    await dragHandle(60, { took: 60, restedFor: 200 });
    await act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 600));
    });
    expect(close).not.toHaveBeenCalled();

    await dragHandle(60, { took: 60 });
    await waitFor(() => expect(close).toHaveBeenCalledTimes(1), { timeout: 2000 });
  });

  it('stays open after a short drag', async () => {
    const close = await renderSheet();
    await dragHandle(20);
    await act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 600));
    });

    expect(close).not.toHaveBeenCalled();
  });
});

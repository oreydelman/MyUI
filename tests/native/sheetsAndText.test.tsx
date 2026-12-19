import { fireEvent, screen } from '@testing-library/react-native';
import { View } from 'react-native';

import { DateInput, SelectInput } from '../../src/native/inputs';
import { getFieldBoxStyle } from '../../src/native/inputs/field';
import { AppText } from '../../src/native/primitives';
import { SideSheet } from '../../src/native/shell';
import { DrawerContext } from '../../src/native/shell/DrawerContext';
import { renderNative, setViewport } from './utils';

beforeEach(() => setViewport(390));

describe('SideSheet', () => {
  it('shows its title and content, and closes from its button', async () => {
    const onClose = jest.fn();
    await renderNative(
      <SideSheet isOpen onClose={onClose} title="Original file" subtitle="scan.pdf">
        <AppText>page one</AppText>
      </SideSheet>
    );

    expect(screen.getByText('Original file')).toBeOnTheScreen();
    expect(screen.getByText('scan.pdf')).toBeOnTheScreen();
    expect(screen.getByText('page one')).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('takes the edge swipe while it has onOpen, and gives it back when it goes', async () => {
    const release = jest.fn();
    let claimed: (() => void) | undefined;
    const claimEdgeSwipe = jest.fn((onOpen: () => void) => {
      claimed = onOpen;

      return release;
    });
    const onOpen = jest.fn();
    const drawer = {
      isAvailable: true,
      isOpen: false,
      openDrawer: () => {},
      closeDrawer: () => {},
      claimEdgeSwipe,
    };
    const { unmount } = await renderNative(
      <DrawerContext.Provider value={drawer}>
        <SideSheet isOpen={false} onClose={() => {}} onOpen={onOpen} title="Original file">
          <AppText>page one</AppText>
        </SideSheet>
      </DrawerContext.Provider>
    );

    expect(claimEdgeSwipe).toHaveBeenCalledTimes(1);
    claimed?.();
    expect(onOpen).toHaveBeenCalledTimes(1);

    await unmount();
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('renders nothing while closed', async () => {
    await renderNative(
      <SideSheet isOpen={false} onClose={() => {}} title="Original file">
        <AppText>page one</AppText>
      </SideSheet>
    );

    expect(screen.queryByText('page one')).not.toBeOnTheScreen();
  });
});

describe('DateInput as text', () => {
  it('shows the date as plain text, in the look it is given', async () => {
    await renderNative(
      <DateInput
        variant="text"
        textAppearance={{ variant: 'body2', color: 'text.primary' }}
        value="2026-10-04"
        onChange={() => {}}
        formatValue={() => '04.10.2026'}
        presentation="dropdown"
        label="Date"
      />
    );

    expect(screen.getByText('04.10.2026')).toBeOnTheScreen();
    expect(screen.queryByTestId('bottom-sheet')).not.toBeOnTheScreen();
  });
});

describe('SelectInput search', () => {
  it('narrows the dropdown list as you type', async () => {
    const measure = jest
      .spyOn(View.prototype as unknown as { measureInWindow: () => void }, 'measureInWindow')
      .mockImplementation(((cb: (x: number, y: number, w: number, h: number) => void) =>
        cb(20, 100, 300, 56)) as never);
    await renderNative(
      <SelectInput
        label="Insurer"
        presentation="dropdown"
        searchable
        value={null}
        onChange={() => {}}
        options={[
          { value: 'a', label: 'Harel' },
          { value: 'b', label: 'Migdal' },
        ]}
      />
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Insurer' }));
    await fireEvent.changeText(screen.getByPlaceholderText('Insurer'), 'mig');

    expect(screen.queryByText('Harel')).not.toBeOnTheScreen();
    expect(screen.getByText('Migdal')).toBeOnTheScreen();
    measure.mockRestore();
  });
});

describe('field fill', () => {
  it('draws the box on the card surface with fill="paper"', () => {
    const theme = {
      colors: {
        error: { main: 'red' },
        primary: { main: 'green' },
        divider: 'grey',
        background: { paper: 'white' },
        surface: { input: 'tint', inputFocus: 'tint2' },
      },
      sizes: { inputHeight: 52 },
      radius: { control: 8 },
      spacing: (n: number) => n * 8,
    } as never;

    expect(
      getFieldBoxStyle(theme, { isActive: false, hasError: false, isDisabled: false })
        .backgroundColor
    ).toBe('tint');
    expect(
      getFieldBoxStyle(theme, { isActive: true, hasError: false, isDisabled: false, fill: 'paper' })
        .backgroundColor
    ).toBe('white');
  });
});

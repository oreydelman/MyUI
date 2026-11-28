import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { defaultBrand } from '../../src/core/theme/defaultBrand';
import { AppDialog, ConfirmDialog, DialogContent } from '../../src/native/dialogs';
import { Column, PageLayout, Row } from '../../src/native/layout';
import { AppText, Button, IconButton } from '../../src/native/primitives';
import { alpha, createNativeTheme } from '../../src/native/theme';
import { renderNative, setViewport } from './utils';

beforeEach(() => setViewport(390));

describe('native theme', () => {
  it('builds both modes from the shared brand', () => {
    const theme = createNativeTheme(defaultBrand, 'light');

    expect(theme.colors.primary.main).toBe(defaultBrand.light.primary.main);
    expect(theme.colors.action.selected).toBe(alpha(defaultBrand.light.primary.main, 0.1));
    expect(theme.spacing(2)).toBe(16);
  });

  it('applies direction fonts to every variant', () => {
    const theme = createNativeTheme(defaultBrand, 'dark', {
      direction: 'rtl',
      fonts: { rtl: { regular: 'Heebo', semibold: 'HeeboSemi' } },
    });

    expect(theme.typography.body2.fontFamily).toBe('Heebo');
    expect(theme.typography.h6.fontFamily).toBe('HeeboSemi');
  });
});

describe('native primitives', () => {
  it('lays out and presses', async () => {
    const onPress = jest.fn();
    await renderNative(
      <PageLayout>
        <Column spacing={2}>
          <Row spacing={1}>
            <AppText>hello</AppText>
            <IconButton icon="close" label="Close" onPress={onPress} />
          </Row>
          <Button label="Save" onPress={onPress} />
        </Column>
      </PageLayout>
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('hello')).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalledTimes(2);
  });
});

describe('native dialogs', () => {
  const dialog = (
    <AppDialog isOpen closeDialog={() => {}} title="Share">
      <DialogContent>
        <AppText>body</AppText>
      </DialogContent>
    </AppDialog>
  );

  it('is a sheet on phones and a dialog on wide screens', async () => {
    const phone = await renderNative(dialog);
    expect(screen.getByTestId('bottom-sheet')).toBeOnTheScreen();
    await phone.unmount();

    setViewport(1200);
    await renderNative(dialog);
    expect(screen.getByTestId('dialog')).toBeOnTheScreen();
  });

  it('ConfirmDialog stays a dialog and closes after confirming', async () => {
    const close = jest.fn();
    const confirm = jest.fn();
    await renderNative(
      <ConfirmDialog isOpen closeDialog={close} title="Delete?" onConfirm={confirm} />
    );

    expect(screen.getByTestId('dialog')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }));

    expect(confirm).toHaveBeenCalled();
    await waitFor(() => expect(close).toHaveBeenCalled());
  });
});

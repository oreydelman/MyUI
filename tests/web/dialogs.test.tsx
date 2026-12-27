import TuneIcon from '@mui/icons-material/Tune';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

import { AppDialog, ConfirmDialog, FormDialog, SettingsDialog } from '../../src/web/dialogs';
import { LanguageSelect, TextInput } from '../../src/web/inputs';
import { renderInForm, renderUI, setViewport } from './utils';

beforeEach(() => setViewport(1280));

describe('AppDialog', () => {
  it('is a titled dialog with a close button on desktop', async () => {
    const close = vi.fn();
    renderUI(
      <AppDialog isOpen closeDialog={close} title="Share">
        body
      </AppDialog>
    );

    expect(screen.getByRole('dialog', { name: 'Share' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(close).toHaveBeenCalledOnce();
  });

  it('is a bottom sheet on mobile unless forced', () => {
    setViewport(390);
    const { unmount } = renderUI(
      <AppDialog isOpen closeDialog={() => {}} title="Share">
        body
      </AppDialog>
    );

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Share' })).toHaveClass('MuiDrawer-paper');
    unmount();

    renderUI(
      <AppDialog isOpen closeDialog={() => {}} title="Share" forceDialog>
        body
      </AppDialog>
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it.each([1280, 390])(
    'keeps clicks from the card it sits in, but the page still sees them (%ipx)',
    async width => {
      setViewport(width);
      const onCard = vi.fn();
      const onPage = vi.fn();
      document.addEventListener('click', onPage);

      renderUI(
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div onClick={onCard}>
          <AppDialog isOpen closeDialog={() => {}} title="Share">
            <button type="button">Inside</button>
          </AppDialog>
        </div>
      );
      await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
      document.removeEventListener('click', onPage);

      expect(onCard).not.toHaveBeenCalled();
      expect(onPage).toHaveBeenCalled();
    }
  );
});

describe('dragging the bottom sheet', () => {
  const HEIGHT = 400;

  beforeEach(() => {
    setViewport(390);
    // jsdom has no layout and leaves transforms as written.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(HEIGHT);
    vi.stubGlobal(
      'DOMMatrixReadOnly',
      class {
        m42: number;
        constructor(transform: string) {
          this.m42 = Number(/translateY\((.+)px\)/.exec(transform)?.[1] ?? 0);
        }
      }
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const renderSheet = (content: ReactNode = 'body') => {
    const close = vi.fn();
    renderUI(
      <AppDialog isOpen closeDialog={close} title="Share">
        {content}
      </AppDialog>
    );

    return { close, sheet: screen.getByRole('dialog', { name: 'Share' }) };
  };

  /** Holds still before letting go, so only the distance counts. */
  const drag = async (element: Element, distance: number) => {
    fireEvent.touchStart(element, { touches: [{ clientX: 0, clientY: 100 }] });
    // The touch counts as a drag from its first real move, so that one doesn't shift the sheet.
    fireEvent.touchMove(element, { touches: [{ clientX: 0, clientY: 110 }] });
    fireEvent.touchMove(element, { touches: [{ clientX: 0, clientY: 110 + distance }] });
    await new Promise(resolve => setTimeout(resolve, 100));
    fireEvent.touchEnd(element);
  };

  it('closes past half its height', async () => {
    const { close, sheet } = renderSheet();
    await drag(sheet, 250);

    await waitFor(() => expect(close).toHaveBeenCalledOnce());
  });

  it('comes back when the app keeps it open', async () => {
    const { close, sheet } = renderSheet();
    await drag(sheet, 250);
    await waitFor(() => expect(close).toHaveBeenCalledOnce());

    await waitFor(() => expect(sheet.style.transform).toBe(''), { timeout: 2000 });
    expect(sheet).toBeVisible();
  });

  it('springs back from a short drag', async () => {
    const { close, sheet } = renderSheet();
    await drag(sheet, 60);

    await waitFor(() => expect(sheet.style.transform).toBe(''), { timeout: 2000 });
    expect(close).not.toHaveBeenCalled();
  });

  it('closes with a quick flick, even a short one', async () => {
    const { close, sheet } = renderSheet();
    fireEvent.touchStart(sheet, { touches: [{ clientX: 0, clientY: 100 }] });
    await new Promise(resolve => setTimeout(resolve, 16));
    fireEvent.touchMove(sheet, { touches: [{ clientX: 0, clientY: 130 }] });
    await new Promise(resolve => setTimeout(resolve, 16));
    fireEvent.touchMove(sheet, { touches: [{ clientX: 0, clientY: 160 }] });
    fireEvent.touchEnd(sheet);

    await waitFor(() => expect(close).toHaveBeenCalledOnce());
  });

  it('leaves drags on an element that handles its own', async () => {
    const { sheet } = renderSheet(<div data-testid="slider" style={{ touchAction: 'none' }} />);
    await drag(screen.getByTestId('slider'), 250);

    expect(sheet.style.boxShadow).toBe('');
    expect(sheet.style.transform).not.toContain('translateY(250px)');
  });
});

describe('ConfirmDialog', () => {
  it('confirms and closes', async () => {
    const close = vi.fn();
    const confirm = vi.fn();
    renderUI(<ConfirmDialog isOpen closeDialog={close} title="Delete it?" onConfirm={confirm} />);

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(confirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(close).toHaveBeenCalledOnce());
  });

  it('disables both buttons while pending and stays open on failure', async () => {
    const close = vi.fn();
    const onError = vi.fn();
    let fail: (error: Error) => void = () => {};
    renderUI(
      <ConfirmDialog
        isOpen
        closeDialog={close}
        title="Leave?"
        confirmLabel="Leave"
        onConfirm={() => new Promise((_, reject) => (fail = reject))}
        onError={onError}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /Leave/ }));
    expect(screen.getByRole('button', { name: /Leave/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();

    fail(new Error('nope'));

    await waitFor(() => expect(onError).toHaveBeenCalledOnce());
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Leave/ })).toBeEnabled();
  });
});

describe('FormDialog', () => {
  const dialog = (onSubmit: (data: unknown) => unknown, close: () => void) => (
    <FormDialog isOpen closeDialog={close} title="New" onSubmit={onSubmit}>
      <TextInput name="name" label="Name" required />
    </FormDialog>
  );

  it('validates, submits, then closes', async () => {
    const onSubmit = vi.fn();
    const close = vi.fn();
    renderInForm(dialog(onSubmit, close), { name: '' });

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.type(screen.getByLabelText('Name'), 'Milk');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => expect(close).toHaveBeenCalledOnce());
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Milk' });
  });

  it('stays open and keeps the values when onSubmit returns false', async () => {
    const close = vi.fn();
    renderInForm(
      dialog(() => Promise.resolve(false), close),
      { name: 'Taken' }
    );

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Create' })).toBeEnabled());
    expect(close).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Name')).toHaveValue('Taken');
  });

  it('resets on cancel', async () => {
    const close = vi.fn();
    const { form } = renderInForm(dialog(vi.fn(), close), { name: '' });

    await userEvent.type(screen.getByLabelText('Name'), 'Draft');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(form().getValues('name')).toBe('');
    expect(close).toHaveBeenCalledOnce();
  });
});

describe('SettingsDialog', () => {
  const sections = [
    { id: 'general', label: 'General', icon: TuneIcon, content: 'general content' },
    { id: 'apps', label: 'Apps', icon: TuneIcon, content: 'apps content' },
  ];

  it.each([
    [1280, 'button'],
    [390, 'tab'],
  ])('switches sections (%ipx, %s)', async (width, role) => {
    setViewport(width);
    renderUI(<SettingsDialog isOpen closeDialog={() => {}} title="Settings" sections={sections} />);
    expect(screen.getByText('general content')).toBeInTheDocument();

    await userEvent.click(screen.getByRole(role, { name: 'Apps' }));

    expect(screen.getByText('apps content')).toBeInTheDocument();
    expect(screen.queryByText('general content')).not.toBeInTheDocument();
  });

  it('opens on the asked section', () => {
    renderUI(
      <SettingsDialog
        isOpen
        closeDialog={() => {}}
        title="Settings"
        sections={sections}
        initialSection="apps"
      />
    );
    expect(screen.getByText('apps content')).toBeInTheDocument();
  });
});

describe('LanguageSelect', () => {
  it('picks a language', async () => {
    const onChange = vi.fn();
    renderUI(
      <LanguageSelect
        label="Language"
        value="en"
        onChange={onChange}
        languages={[
          { code: 'en', label: 'English', flag: 'GB' },
          { code: 'he', label: 'Hebrew', flag: 'IL' },
        ]}
      />
    );

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Hebrew' }));

    expect(onChange).toHaveBeenCalledWith('he');
  });
});

import PetsIcon from '@mui/icons-material/Pets';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { SwipeToDelete } from '../../src/web/motion';
import {
  AccountMenu,
  ActionFab,
  ActionMenu,
  AddTile,
  Avatar,
  CardGrid,
  CardGridSkeleton,
  ClickableCard,
  EditableText,
  EditDeleteButtons,
  EmptyState,
  ErrorBoundary,
  ErrorFallback,
  ErrorState,
  ExpandableSection,
  FileDropZone,
  FilterChips,
  IconFrame,
  InfoTooltip,
  ListRow,
  ListSkeleton,
  LoadingScreen,
  MenuTriggerButton,
  MetricChip,
  PulseIcon,
  QuickPickChip,
  RollingNumber,
  RowEntrance,
  SectionCard,
  SettingsGroup,
  SettingsRow,
  Skeleton,
  SlideOnChange,
  SnackbarProvider,
  UndoSnackbar,
  useSnackbar,
  ViewAllLink,
} from '../../src/web/ui';
import { renderUI, setViewport } from './utils';

beforeEach(() => setViewport(1280));

describe('states', () => {
  it('EmptyState explains and acts', async () => {
    const onClick = vi.fn();
    renderUI(
      <EmptyState
        icon={PetsIcon}
        title="No pets"
        description="Add one"
        action={{ label: 'Add', onClick }}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('Add one')).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('ErrorState retries only when it can', async () => {
    const onRetry = vi.fn();
    const { rerender } = renderUI(<ErrorState onRetry={onRetry} />);

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();

    rerender(<ErrorState message="Offline" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('skeletons announce loading', () => {
    renderUI(
      <>
        <ListSkeleton rows={2} />
        <CardGridSkeleton count={2} />
      </>
    );

    expect(screen.getAllByRole('status', { name: 'Loading…' })).toHaveLength(2);
  });

  it('Skeleton draws a hidden shape with the given size and radius', () => {
    renderUI(<Skeleton width={40} height={40} radius="pill" />);
    const shape = screen.getByTestId('skeleton');

    expect(shape).toHaveAttribute('aria-hidden', 'true');
    expect(shape).toHaveStyle({ width: '40px', height: '40px', borderRadius: '999px' });
  });

  it('LoadingScreen and PulseIcon render', () => {
    renderUI(
      <>
        <LoadingScreen caption="Booting" />
        <PulseIcon icon="/icon.png" alt="App" />
      </>
    );

    expect(screen.getByText('Booting')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'App' })).toBeInTheDocument();
  });

  it('ErrorFallback reloads', async () => {
    const onReload = vi.fn();
    renderUI(<ErrorFallback onReload={onReload} />);

    await userEvent.click(screen.getByRole('button', { name: 'Reload' }));

    expect(onReload).toHaveBeenCalledOnce();
  });

  it('ErrorBoundary catches, reports and resets', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    let shouldThrow = true;
    const Child = () => {
      if (shouldThrow) {
        throw new Error('boom');
      }

      return <p>recovered</p>;
    };

    renderUI(
      <ErrorBoundary
        onError={onError}
        fallback={({ reset }) => <button onClick={reset}>again</button>}
      >
        <Child />
      </ErrorBoundary>
    );

    shouldThrow = false;
    await userEvent.click(screen.getByRole('button', { name: 'again' }));

    expect(onError).toHaveBeenCalledOnce();
    expect(screen.getByText('recovered')).toBeInTheDocument();
  });
});

describe('feedback', () => {
  it('SnackbarProvider shows one toast at a time', async () => {
    const Trigger = () => {
      const { alertSuccess, alertError } = useSnackbar();

      return (
        <>
          <button onClick={() => alertSuccess('Saved')}>ok</button>
          <button onClick={() => alertError('Failed')}>fail</button>
        </>
      );
    };
    renderUI(
      <SnackbarProvider>
        <Trigger />
      </SnackbarProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'ok' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Saved');

    await userEvent.click(screen.getByRole('button', { name: 'fail' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  });

  it('useSnackbar requires its provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Orphan = () => {
      useSnackbar();

      return null;
    };

    expect(() => renderUI(<Orphan />)).toThrow('SnackbarProvider');
  });

  it('UndoSnackbar undoes, or expires when the countdown ends', async () => {
    const onUndo = vi.fn();
    const onExpire = vi.fn();
    renderUI(<UndoSnackbar open message="Removed" onUndo={onUndo} onExpire={onExpire} />);

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    fireEvent.animationEnd(screen.getByTestId('undo-countdown'));

    expect(onUndo).toHaveBeenCalledOnce();
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('SwipeToDelete renders its row', () => {
    renderUI(
      <SwipeToDelete onDelete={() => {}}>
        <ListRow title="Milk" />
      </SwipeToDelete>
    );

    expect(screen.getByText('Milk')).toBeInTheDocument();
  });
});

describe('cards, menus and rows', () => {
  it('ClickableCard opens by click and keyboard, but not from its menu', async () => {
    const edit = vi.fn();
    const remove = vi.fn();
    const Card = () => {
      const [anchor, setAnchor] = useState<HTMLElement | null>(null);

      return (
        <CardGrid>
          <ClickableCard onClick={edit} aria-label="Cat">
            <MenuTriggerButton onClick={event => setAnchor(event.currentTarget)} />
            <ActionMenu
              anchorEl={anchor}
              open={!!anchor}
              onClose={() => setAnchor(null)}
              items={[{ label: 'Delete', color: 'error', onClick: remove }]}
            />
          </ClickableCard>
        </CardGrid>
      );
    };
    renderUI(<Card />);

    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(remove).toHaveBeenCalledOnce();
    expect(edit).not.toHaveBeenCalled();

    const onPage = vi.fn();
    document.addEventListener('click', onPage);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    document.removeEventListener('click', onPage);
    // A menu trigger keeps the card closed, but an open popover elsewhere must still close.
    expect(onPage).toHaveBeenCalled();
    expect(edit).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');

    screen.getByRole('button', { name: 'Cat' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(edit).toHaveBeenCalledOnce();
  });

  it('IconFrame, ListRow, SectionCard and ViewAllLink render together', async () => {
    const onClick = vi.fn();
    renderUI(
      <SectionCard title="Today" action={<ViewAllLink to="/all" />}>
        <ListRow
          icon={<IconFrame icon={PetsIcon} color="success" />}
          title="Feed"
          value={0}
          onClick={onClick}
        />
      </SectionCard>
    );

    await userEvent.click(screen.getByRole('button', { name: /Feed/ }));

    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all' })).toHaveAttribute('href', '/all');
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
  });

  it('settings rows live in groups and expandable sections', async () => {
    renderUI(
      <SettingsGroup title="Preferences">
        <ExpandableSection title="Advanced">
          <SettingsRow label="Beta" helper="Early features">
            <input type="checkbox" aria-label="Beta" />
          </SettingsRow>
        </ExpandableSection>
      </SettingsGroup>
    );

    expect(screen.queryByText('Early features')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Advanced' }));
    expect(screen.getByText('Early features')).toBeInTheDocument();
  });

  it('chips report clicks', async () => {
    const onChange = vi.fn();
    const onPick = vi.fn();
    const onMetric = vi.fn();
    renderUI(
      <>
        <FilterChips value="a" onChange={onChange} options={[{ value: 'b', label: 'Beta' }]} />
        <QuickPickChip label="Milk" trailing="×2" onClick={onPick} />
        <MetricChip label="Overdue" color="warning" onClick={onMetric} />
      </>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Beta' }));
    await userEvent.click(screen.getByRole('button', { name: /Milk/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Overdue' }));

    expect(onChange).toHaveBeenCalledWith('b');
    expect(onPick).toHaveBeenCalledOnce();
    expect(onMetric).toHaveBeenCalledOnce();
  });

  it('MetricChip with a tooltip keeps clicks from the card it sits in', async () => {
    const onCard = vi.fn();

    renderUI(
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={onCard}>
        <MetricChip label="+12%" tooltip="vs last month" />
      </div>
    );

    await userEvent.click(screen.getByText('+12%'));

    expect(onCard).not.toHaveBeenCalled();
  });

  it('EditDeleteButtons run their action without opening the card', async () => {
    const onCard = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    renderUI(
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={onCard}>
        <EditDeleteButtons onEdit={onEdit} onDelete={onDelete} />
      </div>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onCard).not.toHaveBeenCalled();
  });

  it('InfoTooltip opens on tap on phones', async () => {
    setViewport(390);
    renderUI(<InfoTooltip content="Explained" />);

    await userEvent.click(screen.getByRole('button', { name: 'More information' }));

    expect(await screen.findByRole('tooltip')).toHaveTextContent('Explained');
  });

  it('ActionFab creates on desktop and hides on mobile', async () => {
    const onClick = vi.fn();
    const { unmount } = renderUI(<ActionFab onClick={onClick} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(onClick).toHaveBeenCalledOnce();
    unmount();

    setViewport(390);
    renderUI(<ActionFab onClick={onClick} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('ActionFab and the EmptyState action pass buttonProps to their buttons', () => {
    renderUI(
      <>
        <ActionFab onClick={vi.fn()} buttonProps={{ 'data-tour': 'fab' }} />
        <EmptyState
          icon={PetsIcon}
          title="No pets"
          action={{ label: 'Add pet', onClick: vi.fn(), buttonProps: { 'data-tour': 'add' } }}
        />
      </>
    );

    expect(screen.getByRole('button', { name: 'Create' })).toHaveAttribute('data-tour', 'fab');
    expect(screen.getByRole('button', { name: 'Add pet' })).toHaveAttribute('data-tour', 'add');
  });
});

describe('people and files', () => {
  it('Avatar shows initials without a photo', () => {
    renderUI(<Avatar name="Dana Levi" />);

    expect(screen.getByText('DL')).toBeInTheDocument();
  });

  it('EditableText saves on Enter and throws away on Escape', async () => {
    const onChange = vi.fn();
    renderUI(<EditableText value="Old" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Edit: Old' }));
    const field = screen.getByRole('textbox', { name: 'Edit' });
    await userEvent.clear(field);
    await userEvent.type(field, 'New{Enter}');
    expect(onChange).toHaveBeenCalledWith('New');

    await userEvent.click(screen.getByRole('button', { name: 'Edit: Old' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'Edit' }), 'x{Escape}');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('EmptyState hands over dropped files when it takes them', () => {
    const onDropFiles = vi.fn();
    renderUI(<EmptyState icon={PetsIcon} title="No pets" onDropFiles={onDropFiles} />);
    const file = new File(['x'], 'a.pdf', { type: 'application/pdf' });

    fireEvent.drop(screen.getByText('No pets'), {
      dataTransfer: { files: [file], types: ['Files'] },
    });
    expect(onDropFiles).toHaveBeenCalledWith([file]);
  });

  it('FileDropZone hands over dropped files', () => {
    const onFiles = vi.fn();
    renderUI(<FileDropZone onFiles={onFiles} />);
    const file = new File(['x'], 'a.pdf', { type: 'application/pdf' });
    const zone = screen.getByRole('button', { name: 'Drop files here, or choose them' });

    fireEvent.drop(zone, { dataTransfer: { files: [file], types: ['Files'] } });
    expect(onFiles).toHaveBeenCalledWith([file]);
  });
});

describe('AccountMenu', () => {
  it('shows who is signed in and runs the chosen action', async () => {
    const logout = vi.fn();
    renderUI(
      <AccountMenu
        name="Dana Levi"
        email="dana@example.com"
        items={[{ label: 'Log out', color: 'error', hasDivider: true, onClick: logout }]}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Dana Levi' }));
    expect(screen.getByText('dana@example.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Log out' }));

    expect(logout).toHaveBeenCalledOnce();
  });

  it('shows the badge under the name, and hides it when compact', () => {
    const { rerender } = renderUI(<AccountMenu name="Dana Levi" badge="Premium" items={[]} />);

    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('Dana Levi')).toHaveAttribute('title', 'Dana Levi');
    rerender(<AccountMenu name="Dana Levi" badge="Premium" items={[]} isCompact />);
    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('keeps the name as the accessible label when compact', () => {
    renderUI(<AccountMenu name="Dana Levi" items={[]} isCompact />);

    expect(screen.queryByText('Dana Levi')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dana Levi' })).toBeInTheDocument();
  });

  it('AddTile calls back and shows its label', async () => {
    const onClick = vi.fn();
    renderUI(<AddTile label="New account" onClick={onClick} />);

    await userEvent.click(screen.getByRole('button', { name: 'New account' }));

    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('motion components', () => {
  it('RollingNumber reads as one number and moves only the digits that changed', () => {
    const { container, rerender } = renderUI(<RollingNumber text="8,450 ₪" />);
    const reels = () => [...container.querySelectorAll<HTMLElement>('[data-digit]')];
    const before = reels();

    expect(screen.getByText('8,450 ₪')).toBeInTheDocument();
    expect(before.map(reel => reel.dataset.digit)).toEqual(['8', '4', '5', '0']);

    rerender(<RollingNumber text="18,400 ₪" />);

    expect(reels().map(reel => reel.dataset.digit)).toEqual(['1', '8', '4', '0', '0']);
    expect(reels().slice(1)).toEqual(before);
    expect(before[2].style.transform).toBe('translateY(-0%)');
  });

  it.each([
    ['ltr', 'translateX(44px)'],
    ['rtl', 'translateX(-44px)'],
  ] as const)('SlideOnChange enters from the side it comes from (%s)', (direction, transform) => {
    const animate = vi.fn((..._args: unknown[]) => ({ cancel: vi.fn(), onfinish: null }));
    Object.assign(HTMLElement.prototype, { animate });
    const Months = ({ month }: { month: number }) => (
      <SlideOnChange position={month}>Month {month}</SlideOnChange>
    );
    const { rerender } = renderUI(<Months month={1} />, { direction });

    rerender(<Months month={1} />);
    expect(animate).not.toHaveBeenCalled();

    rerender(<Months month={2} />);
    expect(animate.mock.lastCall?.[0]).toEqual([
      { transform, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ]);
    Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  });

  it('RowEntrance animates only a row that is new', () => {
    const animate = vi.fn(() => ({ cancel: vi.fn() }));
    Object.assign(HTMLElement.prototype, { animate });

    renderUI(<RowEntrance isNew={false}>Milk</RowEntrance>);
    expect(animate).not.toHaveBeenCalled();

    renderUI(<RowEntrance isNew>Bread</RowEntrance>);
    expect(animate).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Bread')).toBeInTheDocument();
    Reflect.deleteProperty(HTMLElement.prototype, 'animate');
  });
});

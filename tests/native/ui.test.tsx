import { act, fireEvent, screen } from '@testing-library/react-native';
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  type PanResponderCallbacks,
  type PanResponderGestureState,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { MyUIProvider } from '../../src/core/labels/MyUIProvider';
import { AppText, Button } from '../../src/native/primitives';
import { AppThemeProvider } from '../../src/native/theme';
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
  SwipeToDelete,
  UndoSnackbar,
  useSnackbar,
  ViewAllLink,
} from '../../src/native/ui';
import { renderNative, setViewport } from './utils';

beforeEach(() => {
  jest.useFakeTimers();
  setViewport(390);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

// Icons are hidden from screen readers, so queries for them must include hidden elements.
const queryIcon = (name: string) =>
  screen.queryByTestId(`icon-${name}`, { includeHiddenElements: true });

describe('menus and actions', () => {
  it('EditDeleteButtons run their action without pressing the card', async () => {
    const onCard = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    await renderNative(
      <Pressable onPress={onCard}>
        <EditDeleteButtons onEdit={onEdit} onDelete={onDelete} />
      </Pressable>
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Edit' }), {
      stopPropagation: jest.fn(),
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Delete' }), {
      stopPropagation: jest.fn(),
    });

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onCard).not.toHaveBeenCalled();
  });

  it('ActionMenu closes before running an item and explains a disabled one', async () => {
    const calls: string[] = [];
    await renderNative(
      <ActionMenu
        open
        title="Milk"
        onClose={() => calls.push('close')}
        items={[
          { label: 'Edit', onPress: () => calls.push('edit') },
          { label: 'Delete', onPress: jest.fn(), disabled: true, tooltip: 'Owner only' },
        ]}
      />
    );

    expect(screen.getByTestId('bottom-sheet')).toBeOnTheScreen();
    expect(screen.getByText('Milk')).toBeOnTheScreen();
    expect(screen.getByText('Owner only')).toBeOnTheScreen();
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('menuitem', { name: 'Edit' }));

    expect(calls).toEqual(['close', 'edit']);
  });

  it('ActionMenu is centered on wide screens and renders nothing when closed', async () => {
    setViewport(1200);
    const view = await renderNative(<ActionMenu open onClose={jest.fn()} items={[]} />);
    expect(screen.getByTestId('dialog')).toBeOnTheScreen();
    await view.unmount();

    await renderNative(<ActionMenu open={false} onClose={jest.fn()} items={[]} />);
    expect(screen.queryByTestId('dialog')).toBeNull();
  });

  it('MenuTriggerButton uses the translated label', async () => {
    const onPress = jest.fn();
    await renderNative(
      <MyUIProvider labels={{ more: 'עוד' }}>
        <MenuTriggerButton onPress={onPress} />
      </MyUIProvider>
    );
    await fireEvent.press(screen.getByRole('button', { name: 'עוד' }));

    expect(onPress).toHaveBeenCalled();
  });

  it('ActionFab runs a single action, and hides only when asked', async () => {
    const onPress = jest.fn();
    const view = await renderNative(<ActionFab onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Create' }));
    expect(onPress).toHaveBeenCalled();
    await view.unmount();

    await renderNative(<ActionFab onPress={onPress} hideBelow="md" />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('ActionFab expands into a list of actions', async () => {
    const add = jest.fn();
    await renderNative(
      <ActionFab
        actions={[
          { icon: 'add', label: 'Task', onPress: add },
          { icon: 'cart', label: 'Item', onPress: jest.fn() },
        ]}
      />
    );

    expect(screen.queryByRole('button', { name: 'Task' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Quick actions' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Task' }));

    expect(add).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Task' })).toBeNull();
  });
});

describe('states', () => {
  it('IconFrame draws its icon', async () => {
    await renderNative(<IconFrame icon="paw" color="success" />);

    expect(queryIcon('paw')).not.toBeNull();
  });

  it('EmptyState offers one next step', async () => {
    const onPress = jest.fn();
    await renderNative(
      <EmptyState icon="list" title="No tasks" action={{ label: 'Add task', onPress }} />
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Add task' }));

    expect(screen.getByText('No tasks')).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalled();
  });

  it('ActionFab and the EmptyState action pass buttonProps to their buttons', async () => {
    await renderNative(
      <>
        <ActionFab onPress={jest.fn()} buttonProps={{ testID: 'fab' }} />
        <EmptyState
          icon="list"
          title="No tasks"
          action={{ label: 'Add task', onPress: jest.fn(), buttonProps: { testID: 'add' } }}
        />
      </>
    );

    expect(screen.getByTestId('fab')).toBeOnTheScreen();
    expect(screen.getByTestId('add')).toBeOnTheScreen();
  });

  it('ErrorState retries', async () => {
    const onRetry = jest.fn();
    await renderNative(<ErrorState onRetry={onRetry} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByText('Something went wrong while loading.')).toBeOnTheScreen();
    expect(onRetry).toHaveBeenCalled();
  });

  it('ErrorFallback shows a reload button only with onReload', async () => {
    await renderNative(<ErrorFallback title="Broken" />);

    expect(screen.getByText('Broken')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('ErrorBoundary reports a crash and recovers', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;
    const Flaky = () => {
      if (shouldThrow) {
        throw new Error('boom');
      }

      return <AppText>recovered</AppText>;
    };
    const onError = jest.fn();
    await renderNative(
      <ErrorBoundary onError={onError}>
        <Flaky />
      </ErrorBoundary>
    );

    expect(onError).toHaveBeenCalled();
    shouldThrow = false;
    await fireEvent.press(screen.getByRole('button', { name: 'Reload' }));

    expect(screen.getByText('recovered')).toBeOnTheScreen();
  });

  it('ListSkeleton is announced as loading', async () => {
    await renderNative(<ListSkeleton rows={3} hasTrailing={false} />);

    expect(screen.getByRole('progressbar', { name: 'Loading…' })).toBeBusy();
    expect(screen.getAllByTestId('skeleton-block')).toHaveLength(9);
  });

  it('Skeleton shapes share one pulse and stay hidden from screen readers', async () => {
    const loop = jest.spyOn(Animated, 'loop');
    const loopsBefore = loop.mock.calls.length;
    await renderNative(
      <>
        <Skeleton width={40} height={40} radius="pill" />
        <Skeleton width="60%" height={14} />
      </>
    );
    await advance(0);
    const shapes = screen.getAllByTestId('skeleton', { includeHiddenElements: true });

    expect(shapes).toHaveLength(2);
    expect(loop.mock.calls.length - loopsBefore).toBe(1);
    expect(shapes[0]).toHaveStyle({ width: 40, height: 40, borderRadius: 999 });
    expect(screen.queryAllByTestId('skeleton')).toHaveLength(0);
  });

  it('CardGridSkeleton does not start its pulse under reduced motion', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const loop = jest.spyOn(Animated, 'loop');
    await renderNative(<CardGridSkeleton count={4} />);
    await advance(0);
    const startedBeforeSettingArrived = loop.mock.calls.length;
    await advance(2000);

    expect(loop).toHaveBeenCalledTimes(startedBeforeSettingArrived);
    expect(screen.getAllByTestId('skeleton-block')).toHaveLength(4);
  });

  it('CardGrid picks columns by width', async () => {
    const grid = (
      <CardGrid>
        <AppText>a</AppText>
        <AppText>b</AppText>
      </CardGrid>
    );
    const cellStyle = () =>
      StyleSheet.flatten(screen.getAllByTestId('card-grid-cell')[0].props.style);

    const phone = await renderNative(grid);
    expect(cellStyle().width).toBe('100%');
    await phone.unmount();

    setViewport(1280);
    await renderNative(grid);
    expect(cellStyle().width).toBe('33.3333%');
  });

  it('LoadingScreen shows its caption with and without an icon', async () => {
    const plain = await renderNative(<LoadingScreen />);
    expect(screen.getByRole('progressbar', { name: 'Loading…' })).toBeOnTheScreen();
    await plain.unmount();

    await renderNative(<LoadingScreen icon={{ uri: 'icon.png' }} caption="Starting" />);
    expect(screen.getByText('Starting')).toBeOnTheScreen();
    expect(screen.getAllByTestId('pulse-ring', { includeHiddenElements: true })).toHaveLength(3);
  });

  it('PulseIcon accepts a node or a drawing function', async () => {
    const draw = jest.fn(() => <AppText>drawn</AppText>);
    await renderNative(
      <>
        <PulseIcon icon={<AppText>node</AppText>} alt="Logo" />
        <PulseIcon icon={draw} size={100} />
      </>
    );

    expect(screen.getByRole('image', { name: 'Logo' })).toBeOnTheScreen();
    expect(screen.getByText('node')).toBeOnTheScreen();
    expect(draw).toHaveBeenCalledWith(expect.objectContaining({ size: 55 }));
  });
});

describe('snackbars', () => {
  const Triggers = () => {
    const { alertSuccess, alertError } = useSnackbar();

    return (
      <>
        <Button label="ok" onPress={() => alertSuccess('Saved')} />
        <Button label="fail" onPress={() => alertError('Failed')} />
      </>
    );
  };
  const tree = (
    <SnackbarProvider>
      <Triggers />
    </SnackbarProvider>
  );

  it('SnackbarProvider shows one toast at a time for four seconds and announces it', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await renderNative(tree);

    await fireEvent.press(screen.getByRole('button', { name: 'ok' }));
    await advance(3000);
    await fireEvent.press(screen.getByRole('button', { name: 'fail' }));

    expect(screen.queryByText('Saved')).toBeNull();
    expect(announce).toHaveBeenLastCalledWith('Failed');
    await advance(3999);
    expect(screen.getByText('Failed')).toBeOnTheScreen();
    await advance(1);
    expect(screen.queryByText('Failed')).toBeNull();
  });

  it('places the toast at the top on phones and bottom-end otherwise', async () => {
    const position = () => StyleSheet.flatten(screen.getByTestId('snackbar-position').props.style);

    const phone = await renderNative(tree);
    await fireEvent.press(screen.getByRole('button', { name: 'ok' }));
    expect(position().top).toBe(8);
    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Saved')).toBeNull();
    await phone.unmount();

    setViewport(1200);
    await renderNative(tree);
    await fireEvent.press(screen.getByRole('button', { name: 'ok' }));
    expect(position()).toMatchObject({ bottom: 24, alignItems: 'flex-end' });
  });

  it('UndoSnackbar expires exactly once and restarts for a new actionKey', async () => {
    const onExpire = jest.fn();
    const undoTree = (actionKey: string) => (
      <UndoSnackbar
        open
        actionKey={actionKey}
        message="Removed"
        onUndo={jest.fn()}
        onExpire={() => onExpire(actionKey)}
      />
    );
    const view = await renderNative(undoTree('a'));

    expect(StyleSheet.flatten(screen.getByTestId('undo-snackbar').props.style).bottom).toBe(68);
    await advance(4000);
    await view.rerender(undoTree('b'));
    await advance(4999);
    expect(onExpire).not.toHaveBeenCalled();
    await advance(1);
    await view.rerender(undoTree('b'));
    await advance(20000);

    expect(onExpire.mock.calls).toEqual([['b']]);
  });

  it('UndoSnackbar never expires after undo', async () => {
    const onUndo = jest.fn();
    const onExpire = jest.fn();
    await renderNative(<UndoSnackbar open message="Removed" onUndo={onUndo} onExpire={onExpire} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    await advance(10000);

    expect(onUndo).toHaveBeenCalled();
    expect(onExpire).not.toHaveBeenCalled();
  });
});

describe('rows and cards', () => {
  it('SettingsGroup titles its SettingsRows', async () => {
    await renderNative(
      <SettingsGroup title="Preferences">
        <SettingsRow label="Language" helper="Used everywhere">
          <AppText>English</AppText>
        </SettingsRow>
        <SettingsRow label="Theme">
          <AppText>Dark</AppText>
        </SettingsRow>
      </SettingsGroup>
    );

    expect(screen.getByRole('header', { name: 'Preferences' })).toBeOnTheScreen();
    expect(screen.getByText('Used everywhere')).toBeOnTheScreen();
    expect(screen.getByText('Theme')).toBeOnTheScreen();
  });

  it('ExpandableSection shows and hides its content', async () => {
    await renderNative(
      <ExpandableSection title="Advanced">
        <AppText>secret</AppText>
      </ExpandableSection>
    );
    const header = () => screen.getByRole('button', { name: 'Advanced' });

    expect(screen.queryByText('secret')).toBeNull();
    await fireEvent.press(header());
    expect(screen.getByText('secret', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(header()).toBeExpanded();
    await fireEvent.press(header());
    expect(screen.queryByText('secret', { includeHiddenElements: true })).toBeNull();
  });

  it('ClickableCard keeps its action separate from the card press', async () => {
    const onPress = jest.fn();
    const onMenu = jest.fn();
    await renderNative(
      <ClickableCard onPress={onPress} action={<MenuTriggerButton onPress={onMenu} />}>
        <AppText>Groceries</AppText>
      </ClickableCard>
    );

    await fireEvent.press(screen.getByRole('button', { name: 'More actions' }));
    expect(onPress).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText('Groceries'));
    expect(onPress).toHaveBeenCalled();
    expect(onMenu).toHaveBeenCalledTimes(1);
  });

  it('ListRow is a button only with onPress', async () => {
    const onPress = jest.fn();
    await renderNative(
      <>
        <ListRow title="Static" value={3} />
        <ListRow title="Feed" subtitle="Daily" onPress={onPress} />
      </>
    );

    expect(screen.getAllByRole('button')).toHaveLength(1);
    await fireEvent.press(screen.getByText('Feed'));
    expect(onPress).toHaveBeenCalled();
    expect(screen.getByText('3')).toBeOnTheScreen();
  });

  it('SectionCard holds a ViewAllLink in its action slot', async () => {
    const onPress = jest.fn();
    await renderNative(
      <SectionCard title="Today" action={<ViewAllLink onPress={onPress} />}>
        <AppText>rows</AppText>
      </SectionCard>
    );
    await fireEvent.press(screen.getByRole('link', { name: 'See all' }));

    expect(screen.getByRole('header', { name: 'Today' })).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalled();
  });
});

describe('chips and help', () => {
  it('FilterChips marks the selected value and reports changes', async () => {
    const onChange = jest.fn();
    await renderNative(
      <FilterChips
        value="open"
        onChange={onChange}
        options={[
          { value: 'open', label: 'Open' },
          { value: 'done', label: 'Done' },
        ]}
      />
    );

    expect(screen.getByRole('button', { name: 'Open' })).toBeSelected();
    await fireEvent.press(screen.getByRole('button', { name: 'Done' }));
    expect(onChange).toHaveBeenCalledWith('done');
  });

  it('QuickPickChip isolates its trailing text', async () => {
    const onPress = jest.fn();
    await renderNative(<QuickPickChip label="Milk" trailing="×2" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Milk'));

    expect(screen.getByText('⁨×2⁩')).toBeOnTheScreen();
    expect(onPress).toHaveBeenCalled();
  });

  it('MetricChip explains itself on tap', async () => {
    await renderNative(<MetricChip label="+12%" tooltip="vs last week" isLtr />);

    expect(screen.getByText('⁦+12%⁩')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: '+12%' }));
    expect(screen.getByText('vs last week')).toBeOnTheScreen();
  });

  it('MetricChip prefers onPress and keeps the explanation on long press', async () => {
    const onPress = jest.fn();
    await renderNative(<MetricChip label="3" tooltip="open tasks" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: '3' }));

    expect(onPress).toHaveBeenCalled();
    expect(screen.queryByText('open tasks')).toBeNull();
    await fireEvent(screen.getByRole('button', { name: '3' }), 'longPress');
    expect(screen.getByText('open tasks')).toBeOnTheScreen();
  });

  it('InfoTooltip opens and closes its explanation', async () => {
    await renderNative(<InfoTooltip content="Counted monthly." />);
    await fireEvent.press(screen.getByRole('button', { name: 'More information' }));
    expect(screen.getByText('Counted monthly.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Counted monthly.')).toBeNull();
  });
});

describe('SwipeToDelete', () => {
  const gesture = (dx: number, dy = 0, vx = 0) => ({ dx, dy, vx }) as PanResponderGestureState;
  const event = { nativeEvent: { timestamp: 0 } } as Parameters<
    NonNullable<PanResponderCallbacks['onPanResponderRelease']>
  >[0];

  // The gesture callbacks are driven directly: a synthetic touch history is not worth faking.
  const renderSwipe = async (
    direction: 'ltr' | 'rtl',
    { disabled = false, opensConfirmation = false } = {}
  ) => {
    const create = jest.spyOn(PanResponder, 'create');
    const onDelete = jest.fn();
    await renderNative(
      <AppThemeProvider direction={direction}>
        <SwipeToDelete
          onDelete={onDelete}
          disabled={disabled}
          opensConfirmation={opensConfirmation}
        >
          <AppText>Milk</AppText>
        </SwipeToDelete>
      </AppThemeProvider>
    );
    await fireEvent(screen.getByTestId('swipe-row'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 60 } },
    });

    return { onDelete, config: create.mock.calls[create.mock.calls.length - 1][0] };
  };

  it.each([
    ['ltr', -1],
    ['rtl', 1],
  ] as const)('deletes only on a long swipe toward the start (%s)', async (direction, sign) => {
    const { onDelete, config } = await renderSwipe(direction);
    const release = async (dx: number) => {
      await act(async () => {
        config.onPanResponderRelease!(event, gesture(dx));
      });
      await advance(300);
    };

    expect(config.onMoveShouldSetPanResponder!(event, gesture(30 * sign))).toBe(true);
    expect(config.onMoveShouldSetPanResponder!(event, gesture(-30 * sign))).toBe(false);
    expect(config.onMoveShouldSetPanResponder!(event, gesture(30 * sign, 40))).toBe(false);

    await release(120 * sign);
    await release(-260 * sign);
    expect(onDelete).not.toHaveBeenCalled();

    await release(260 * sign);
    await advance(300);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('deletes on a quick flick, and asks at once when the app confirms first', async () => {
    const { onDelete, config } = await renderSwipe('ltr', { opensConfirmation: true });

    await act(async () => {
      config.onPanResponderRelease!(event, gesture(-60, 0, -0.8));
    });
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('does not take a rested finger for a flick', async () => {
    const { onDelete, config } = await renderSwipe('ltr', { opensConfirmation: true });
    const rested = { nativeEvent: { timestamp: 500 } } as typeof event;

    await act(async () => {
      config.onPanResponderRelease!(rested, gesture(-60, 0, -0.8));
    });
    expect(onDelete).not.toHaveBeenCalled();
  });

  // Called directly: fireEvent drops every event on a view whose pan responder declines taps.
  const runDelete = (row: ReturnType<typeof screen.getByTestId>) =>
    act(async () => {
      row.props.onAccessibilityAction({ nativeEvent: { actionName: 'delete' } });
    });

  it('offers delete as an accessibility action', async () => {
    const { onDelete } = await renderSwipe('ltr');
    const row = screen.getByTestId('swipe-content');

    expect(row.props.accessibilityActions).toEqual([{ name: 'delete', label: 'Delete' }]);
    await runDelete(row);
    expect(onDelete).toHaveBeenCalled();
  });

  it('does nothing while disabled', async () => {
    const { onDelete, config } = await renderSwipe('ltr', { disabled: true });
    const row = screen.getByTestId('swipe-content');

    expect(config.onMoveShouldSetPanResponder!(event, gesture(-60))).toBe(false);
    await runDelete(row);
    expect(onDelete).not.toHaveBeenCalled();
  });
});

describe('people and files', () => {
  it('Avatar shows initials without a photo', async () => {
    await renderNative(<Avatar name="Dana Levi" />);

    expect(screen.getByText('DL')).toBeOnTheScreen();
  });

  it('EditableText saves the new text when editing ends', async () => {
    const onChange = jest.fn();
    await renderNative(<EditableText value="Old" onChange={onChange} />);

    await fireEvent.press(screen.getByText('Old'));
    const field = screen.getByLabelText('Edit');
    await fireEvent.changeText(field, 'New');
    await fireEvent(field, 'submitEditing');

    expect(onChange).toHaveBeenCalledWith('New');
  });

  it('EmptyState with onDropFiles still acts on a phone, where nothing can be dropped', async () => {
    const onPress = jest.fn();
    await renderNative(
      <EmptyState title="No files" action={{ label: 'Upload', onPress }} onDropFiles={jest.fn()} />
    );

    await fireEvent.press(screen.getByText('Upload'));
    expect(onPress).toHaveBeenCalled();
  });

  it('FileDropZone opens the picker', async () => {
    const onPick = jest.fn();
    await renderNative(<FileDropZone onPick={onPick} />);

    await fireEvent.press(screen.getByText('Choose files'));
    expect(onPick).toHaveBeenCalled();
  });
});

describe('AccountMenu', () => {
  it('shows the badge beside the name and reads it out, and hides it when compact', async () => {
    const { rerender } = await renderNative(
      <AccountMenu name="Dana Levi" badge="Premium" items={[]} />
    );

    expect(screen.getByText('Premium')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dana Levi, Premium' })).toBeTruthy();
    await rerender(<AccountMenu name="Dana Levi" badge="Premium" items={[]} isCompact />);
    expect(screen.queryByText('Premium')).toBeNull();
  });

  it('shows who is signed in and runs the chosen action', async () => {
    const logout = jest.fn();
    // The menu is placed from where the trigger sits, which only a real screen can measure.
    const measure = jest
      .spyOn(View.prototype as unknown as { measureInWindow: () => void }, 'measureInWindow')
      .mockImplementation(((cb: (x: number, y: number, w: number, h: number) => void) =>
        cb(20, 700, 200, 56)) as never);
    await renderNative(
      <AccountMenu
        name="Dana Levi"
        email="dana@example.com"
        items={[{ label: 'Log out', color: 'error', hasDivider: true, onPress: logout }]}
      />
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Dana Levi' }));
    expect(screen.getByTestId('menu-popover', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('dana@example.com', { includeHiddenElements: true })).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('menuitem', { name: 'Log out', includeHiddenElements: true })
    );

    expect(logout).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('menu-popover')).toBeNull();
    measure.mockRestore();
  });

  it('AddTile presses through', async () => {
    const onPress = jest.fn();
    await renderNative(<AddTile label="New account" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'New account' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('motion components', () => {
  it('RollingNumber is read as one number', async () => {
    await renderNative(<RollingNumber text="8,450 ₪" />);

    expect(screen.getByLabelText('8,450 ₪')).toBeTruthy();
  });

  it('SlideOnChange keeps its content mounted when it moves', async () => {
    const view = await renderNative(
      <SlideOnChange position={1}>
        <AppText>January</AppText>
      </SlideOnChange>
    );
    await view.rerender(
      <SlideOnChange position={2}>
        <AppText>February</AppText>
      </SlideOnChange>
    );
    await advance(400);

    expect(screen.getByText('February')).toBeTruthy();
    expect(screen.getByTestId('slide-content')).toHaveStyle({ opacity: 1 });
  });

  it('RowEntrance opens to the height of its content', async () => {
    await renderNative(
      <RowEntrance isNew testID="row">
        <AppText>Milk</AppText>
      </RowEntrance>
    );
    expect(screen.getByTestId('row')).toHaveStyle({ height: 0 });

    await fireEvent(screen.getByTestId('entrance-content'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 60 } },
    });
    await advance(1200);

    expect(screen.getByTestId('row')).not.toHaveStyle({ height: 0 });
  });
});

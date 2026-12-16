import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import { type SlotWriter, useSlotStack, useSlotValue } from './useSlotStack';

/** A page above the current one, shown before its title. */
export interface Breadcrumb {
  label: string;
  onPress: () => void;
}

const noBreadcrumbs: readonly Breadcrumb[] = [];

export interface PageHeaderState {
  title: string;
  breadcrumbs: readonly Breadcrumb[];
  navBarActions: ReactNode;
  navBarCenter: ReactNode;
  primaryAction: (() => void) | null;
}

interface PageHeaderSlots {
  title: SlotWriter<string>;
  breadcrumbs: SlotWriter<readonly Breadcrumb[]>;
  navBarActions: SlotWriter<ReactNode>;
  navBarCenter: SlotWriter<ReactNode>;
  primaryAction: SlotWriter<(() => void) | null>;
}

const noopWriter = { set: () => {}, remove: () => {} };

// Two contexts: pages only subscribe to the stable writers, so filling a slot never re-renders the
// page that filled it. That is what makes inline values safe here.
const StateContext = createContext<PageHeaderState>({
  title: '',
  breadcrumbs: noBreadcrumbs,
  navBarActions: null,
  navBarCenter: null,
  primaryAction: null,
});

const SlotsContext = createContext<PageHeaderSlots>({
  title: noopWriter,
  breadcrumbs: noopWriter,
  navBarActions: noopWriter,
  navBarCenter: noopWriter,
  primaryAction: noopWriter,
});

/**
 * Holds what the current page pushes into the shell. The app shells already include it.
 *
 * @example
 * <PageHeaderProvider><MyShell /></PageHeaderProvider>
 */
export const PageHeaderProvider = ({ children }: { children: ReactNode }) => {
  const [title, titleSlot] = useSlotStack('');
  const [breadcrumbs, breadcrumbsSlot] = useSlotStack(noBreadcrumbs);
  const [navBarActions, actionsSlot] = useSlotStack<ReactNode>(null);
  const [navBarCenter, centerSlot] = useSlotStack<ReactNode>(null);
  const [primaryAction, primarySlot] = useSlotStack<(() => void) | null>(null);

  const slots = useMemo(
    () => ({
      title: titleSlot,
      breadcrumbs: breadcrumbsSlot,
      navBarActions: actionsSlot,
      navBarCenter: centerSlot,
      primaryAction: primarySlot,
    }),
    [titleSlot, breadcrumbsSlot, actionsSlot, centerSlot, primarySlot]
  );
  const state = useMemo(
    () => ({ title, breadcrumbs, navBarActions, navBarCenter, primaryAction }),
    [title, breadcrumbs, navBarActions, navBarCenter, primaryAction]
  );

  return (
    <SlotsContext.Provider value={slots}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </SlotsContext.Provider>
  );
};

/**
 * Reads the page header slots. For building custom shells; pages use the setter hooks.
 *
 * @example
 * const { title, primaryAction } = usePageHeaderState();
 */
export const usePageHeaderState = () => useContext(StateContext);

/**
 * Sets the page title shown in the top bar, optionally after the pages above it.
 *
 * @example
 * usePageHeader(t('tasks.new'), [{ label: t('tasks.title'), onPress: openTasks }]);
 */
export const usePageHeader = (title: string, breadcrumbs = noBreadcrumbs) => {
  const slots = useContext(SlotsContext);
  useSlotValue(slots.title, title);
  useSlotValue(slots.breadcrumbs, breadcrumbs);
};

/**
 * Puts controls in the top bar, after the title. Memoize large trees to avoid extra bar renders.
 *
 * @example
 * useNavBarActions(<SegmentedToggle options={views} value={view} onChange={setView} />);
 */
export const useNavBarActions = (actions: ReactNode) => {
  useSlotValue(useContext(SlotsContext).navBarActions, actions);
};

/**
 * Puts one control in the middle of the mobile top bar (at the end on wide screens), such as a
 * period selector.
 *
 * @example
 * useNavBarCenter(<MonthSelector value={month} onChange={setMonth} />);
 */
export const useNavBarCenter = (node: ReactNode) => {
  useSlotValue(useContext(SlotsContext).navBarCenter, node);
};

/**
 * Registers the page's single create action. It drives the center "+" of the bottom navigation.
 * Pass `null` for a page that has none.
 *
 * @example
 * usePrimaryAction(openCreateDialog);
 */
export const usePrimaryAction = (action: (() => void) | null) => {
  const actionRef = useRef(action);
  const hasAction = action !== null;
  const run = useCallback(() => actionRef.current?.(), []);

  useEffect(() => {
    actionRef.current = action;
  });

  useSlotValue(useContext(SlotsContext).primaryAction, hasAction ? run : null);
};

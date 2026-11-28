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

export interface PageHeaderState {
  title: string;
  navBarActions: ReactNode;
  navBarCenter: ReactNode;
  primaryAction: (() => void) | null;
}

interface PageHeaderSlots {
  title: SlotWriter<string>;
  navBarActions: SlotWriter<ReactNode>;
  navBarCenter: SlotWriter<ReactNode>;
  primaryAction: SlotWriter<(() => void) | null>;
}

const noopWriter = { set: () => {}, remove: () => {} };

// Two contexts: pages only subscribe to the stable writers, so filling a slot never re-renders the
// page that filled it. That is what makes inline values safe here.
const StateContext = createContext<PageHeaderState>({
  title: '',
  navBarActions: null,
  navBarCenter: null,
  primaryAction: null,
});

const SlotsContext = createContext<PageHeaderSlots>({
  title: noopWriter,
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
  const [navBarActions, actionsSlot] = useSlotStack<ReactNode>(null);
  const [navBarCenter, centerSlot] = useSlotStack<ReactNode>(null);
  const [primaryAction, primarySlot] = useSlotStack<(() => void) | null>(null);

  const slots = useMemo(
    () => ({
      title: titleSlot,
      navBarActions: actionsSlot,
      navBarCenter: centerSlot,
      primaryAction: primarySlot,
    }),
    [titleSlot, actionsSlot, centerSlot, primarySlot]
  );
  const state = useMemo(
    () => ({ title, navBarActions, navBarCenter, primaryAction }),
    [title, navBarActions, navBarCenter, primaryAction]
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
 * Sets the page title shown in the top bar.
 *
 * @example
 * usePageHeader(t('tasks.title'));
 */
export const usePageHeader = (title: string) => {
  useSlotValue(useContext(SlotsContext).title, title);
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

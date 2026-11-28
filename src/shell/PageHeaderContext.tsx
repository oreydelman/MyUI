import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface PageHeaderState {
  title: string;
  navBarActions: ReactNode;
  navBarCenter: ReactNode;
  primaryAction: (() => void) | null;
}

interface PageHeaderSetters {
  setTitle: Dispatch<SetStateAction<string>>;
  setNavBarActions: Dispatch<SetStateAction<ReactNode>>;
  setNavBarCenter: Dispatch<SetStateAction<ReactNode>>;
  setPrimaryAction: Dispatch<SetStateAction<(() => void) | null>>;
}

const noop = () => {};

// Two contexts: pages only subscribe to the stable setters, so filling a slot never re-renders the
// page that filled it. That is what makes inline values safe here.
const StateContext = createContext<PageHeaderState>({
  title: '',
  navBarActions: null,
  navBarCenter: null,
  primaryAction: null,
});

const SettersContext = createContext<PageHeaderSetters>({
  setTitle: noop,
  setNavBarActions: noop,
  setNavBarCenter: noop,
  setPrimaryAction: noop,
});

/**
 * Holds what the current page pushes into the shell. `AppLayout` already includes it.
 *
 * @example
 * <PageHeaderProvider><MyShell /></PageHeaderProvider>
 */
export const PageHeaderProvider = ({ children }: { children: ReactNode }) => {
  const [title, setTitle] = useState('');
  const [navBarActions, setNavBarActions] = useState<ReactNode>(null);
  const [navBarCenter, setNavBarCenter] = useState<ReactNode>(null);
  const [primaryAction, setPrimaryAction] = useState<(() => void) | null>(null);

  const setters = useMemo(
    () => ({ setTitle, setNavBarActions, setNavBarCenter, setPrimaryAction }),
    []
  );
  const state = useMemo(
    () => ({ title, navBarActions, navBarCenter, primaryAction }),
    [title, navBarActions, navBarCenter, primaryAction]
  );

  return (
    <SettersContext.Provider value={setters}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </SettersContext.Provider>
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
 * Sets the page title shown in the desktop top bar.
 *
 * @example
 * usePageHeader(t('tasks.title'));
 */
export const usePageHeader = (title: string) => {
  const { setTitle } = useContext(SettersContext);

  useEffect(() => {
    setTitle(title);

    return () => setTitle('');
  }, [title, setTitle]);
};

/**
 * Puts controls in the top bar, after the title. Memoize large trees to avoid extra bar renders.
 *
 * @example
 * useNavBarActions(<SegmentedToggle options={views} value={view} onChange={setView} />);
 */
export const useNavBarActions = (actions: ReactNode) => {
  const { setNavBarActions } = useContext(SettersContext);

  useEffect(() => {
    setNavBarActions(actions);
  }, [actions, setNavBarActions]);

  useEffect(() => () => setNavBarActions(null), [setNavBarActions]);
};

/**
 * Puts one control in the middle of the mobile top bar (at the end on desktop), such as a period
 * selector.
 *
 * @example
 * useNavBarCenter(<MonthSelector value={month} onChange={setMonth} />);
 */
export const useNavBarCenter = (node: ReactNode) => {
  const { setNavBarCenter } = useContext(SettersContext);

  useEffect(() => {
    setNavBarCenter(node);
  }, [node, setNavBarCenter]);

  useEffect(() => () => setNavBarCenter(null), [setNavBarCenter]);
};

/**
 * Registers the page's single create action. It drives the center "+" of the bottom navigation.
 * Pass `null` to hide it.
 *
 * @example
 * usePrimaryAction(openCreateDialog);
 */
export const usePrimaryAction = (action: (() => void) | null) => {
  const { setPrimaryAction } = useContext(SettersContext);
  const actionRef = useRef(action);
  const hasAction = action !== null;

  useEffect(() => {
    actionRef.current = action;
  });

  useEffect(() => {
    if (!hasAction) {
      return;
    }

    setPrimaryAction(() => () => actionRef.current?.());

    return () => setPrimaryAction(null);
  }, [hasAction, setPrimaryAction]);
};

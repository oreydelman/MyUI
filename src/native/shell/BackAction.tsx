import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';

type BackHandler = () => void;

interface BackRegistry {
  add: (handler: BackHandler) => void;
  remove: (handler: BackHandler) => void;
}

// Split like the page header contexts: screens subscribe only to the stable registry.
const RegistryContext = createContext<BackRegistry>({ add: () => {}, remove: () => {} });
const CurrentContext = createContext<BackHandler | null>(null);

export const BackActionProvider = ({ children }: { children: ReactNode }) => {
  // A stack, because navigators keep the screens underneath mounted.
  const [handlers, setHandlers] = useState<BackHandler[]>([]);
  const [registry] = useState<BackRegistry>(() => ({
    add: handler => setHandlers(previous => [...previous, handler]),
    remove: handler => setHandlers(previous => previous.filter(other => other !== handler)),
  }));

  return (
    <RegistryContext.Provider value={registry}>
      <CurrentContext.Provider value={handlers[handlers.length - 1] ?? null}>
        {children}
      </CurrentContext.Provider>
    </RegistryContext.Provider>
  );
};

export const useCurrentBackAction = () => useContext(CurrentContext);

/**
 * Shows a back button in the header while the calling screen is mounted. The latest registration
 * wins, and the one before it returns when that screen unmounts. Pass `null` to register nothing.
 *
 * @example
 * useBackAction(router.canGoBack() ? () => router.back() : null);
 */
export const useBackAction = (action: (() => void) | null) => {
  const { add, remove } = useContext(RegistryContext);
  const actionRef = useRef(action);
  const hasAction = action !== null;

  useEffect(() => {
    actionRef.current = action;
  });

  useEffect(() => {
    if (!hasAction) {
      return;
    }

    const handler = () => actionRef.current?.();

    add(handler);

    return () => remove(handler);
  }, [hasAction, add, remove]);
};

import { createContext, type ReactNode, useContext, useMemo } from 'react';

import { defaultLabels, type MyUILabels } from './defaultLabels';

const LabelsContext = createContext<MyUILabels>(defaultLabels);

export interface MyUIProviderProps {
  children: ReactNode;
  /** Overrides for any subset of the labels. Rebuild this object when the language changes. */
  labels?: Partial<MyUILabels>;
}

/**
 * Optional. Supplies translated strings to every component; unset labels stay in English.
 *
 * @example
 * <MyUIProvider labels={{ cancel: t('cancel'), required: field => t('required', { field }) }}>
 *   <App />
 * </MyUIProvider>
 */
export const MyUIProvider = ({ children, labels }: MyUIProviderProps) => {
  const parent = useContext(LabelsContext);
  const value = useMemo(() => ({ ...parent, ...labels }), [parent, labels]);

  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
};

/**
 * Returns the active labels.
 *
 * @example
 * const labels = useLabels();
 */
export const useLabels = () => useContext(LabelsContext);

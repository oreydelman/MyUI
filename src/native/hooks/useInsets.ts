import { useContext } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

const NONE = { top: 0, bottom: 0, left: 0, right: 0 };

/**
 * Safe-area insets, or zeros without a `SafeAreaProvider` (expo-router includes one).
 *
 * @example
 * const { bottom } = useInsets();
 */
export const useInsets = () => useContext(SafeAreaInsetsContext) ?? NONE;

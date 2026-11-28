import { Platform, type ViewProps } from 'react-native';

/**
 * Props that make a subtree lay out in `direction`. On the web, react-native-web resolves `start`
 * and `end` from the `dir` attribute; the style alone mirrors rows but not those. Every root of a
 * tree needs them, including each `Modal`.
 */
export const getDirectionProps = (direction: 'ltr' | 'rtl') => ({
  directionStyle: { direction },
  webProps: (Platform.OS === 'web' ? { dir: direction } : {}) as ViewProps,
});

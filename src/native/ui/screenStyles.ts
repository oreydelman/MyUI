import { StyleSheet } from 'react-native';

/** Layout shared by the full-screen loader and crash page. */
export const screenStyles = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    zIndex: 1100,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

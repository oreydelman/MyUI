import type { NativeTheme } from '../theme/createNativeTheme';

/** An icon button drawn smaller than a touch target, whose pressable area still is one. */
export const getCompactControlProps = (theme: NativeTheme, size: number) => ({
  hitSlop: (theme.sizes.touchTarget - size) / 2,
  style: { width: size, height: size, borderRadius: size / 2 },
});

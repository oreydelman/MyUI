import { isValidElement, type ReactNode, useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  type ImageSourcePropType,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTheme } from '../theme/AppThemeProvider';
import { resolveThemeColor, type ThemeColor } from '../theme/createNativeTheme';

const RING_DELAYS = [0, 600, 1200];
// Ambient motion, so it is deliberately slower than the interaction durations.
const RING_PERIOD = 2400;

export type PulseIconSource =
  ImageSourcePropType | ReactNode | ((props: { color: string; size: number }) => ReactNode);

export interface PulseIconProps extends Omit<ViewProps, 'children'> {
  /** An image (`require(...)`, `{ uri }` or a URL), a node, or a function drawing an icon. */
  icon: PulseIconSource;
  /** Accessible name of the icon. Leave empty when text next to it says the same. */
  alt?: string;
  /** Ring diameter; the icon is 55% of it. */
  size?: number;
  /** Color of the rings, and the one passed to a function icon. */
  color?: ThemeColor;
  /** Springs the icon in once. */
  animateEntry?: boolean;
}

// A number is a `require`d asset and a string a URL; anything else without a `uri` is a node.
const toImageSource = (icon: PulseIconSource): ImageSourcePropType | null => {
  if (typeof icon === 'string') {
    return { uri: icon };
  }

  if (typeof icon === 'number') {
    return icon;
  }

  if (!icon || typeof icon !== 'object' || isValidElement(icon)) {
    return null;
  }

  const first: unknown = Array.isArray(icon) ? icon[0] : icon;

  return first && typeof first === 'object' && 'uri' in first
    ? (icon as ImageSourcePropType)
    : null;
};

const Ring = ({ delay, size, color }: { delay: number; size: number; color: string }) => {
  const [progress] = useState(() => new Animated.Value(0));
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(0);

      return;
    }

    const animation = Animated.sequence([
      Animated.delay(delay),
      Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: RING_PERIOD,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        })
      ),
    ]);

    animation.start();

    return () => animation.stop();
  }, [progress, delay, reduceMotion]);

  return (
    <Animated.View
      testID="pulse-ring"
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          opacity: progress.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.6, 0] }),
          transform: [
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.3] }) },
          ],
        },
      ]}
    />
  );
};

/**
 * The brand moment: an icon inside three pulsing rings. Still under reduced motion.
 *
 * @example
 * <PulseIcon icon={require('../assets/icon.png')} animateEntry />
 */
export const PulseIcon = ({
  icon,
  alt = '',
  size = 200,
  color = 'primary',
  animateEntry = false,
  style,
  ...props
}: PulseIconProps) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [entry] = useState(() => new Animated.Value(animateEntry ? 0 : 1));
  const resolved = resolveThemeColor(theme, color);
  const iconSize = Math.round(size * 0.55);
  const image = toImageSource(icon);

  useEffect(() => {
    if (!animateEntry || reduceMotion) {
      entry.setValue(1);

      return;
    }

    const animation = Animated.spring(entry, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: true,
    });

    animation.start();

    return () => animation.stop();
  }, [entry, animateEntry, reduceMotion]);

  return (
    <View {...props} style={[styles.root, { width: size, height: size }, style]}>
      {RING_DELAYS.map(delay => (
        <Ring key={delay} delay={delay} size={size} color={resolved} />
      ))}
      <Animated.View
        accessible={Boolean(alt)}
        accessibilityRole={alt ? 'image' : undefined}
        accessibilityLabel={alt || undefined}
        style={[
          styles.icon,
          {
            width: iconSize,
            height: iconSize,
            opacity: entry.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 1, 1],
              extrapolate: 'clamp',
            }),
            transform: [
              { scale: entry.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }) },
            ],
          },
        ]}
      >
        {image ? (
          <Image
            source={image}
            resizeMode="contain"
            style={{ width: iconSize, height: iconSize }}
          />
        ) : typeof icon === 'function' ? (
          icon({ color: resolved, size: iconSize })
        ) : (
          (icon as ReactNode)
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  ring: { position: 'absolute', borderWidth: 1 },
  icon: { alignItems: 'center', justifyContent: 'center' },
});

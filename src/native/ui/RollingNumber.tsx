import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { splitRollingText } from '../../core/motion/rollingText';
import { digitRollDuration } from '../../core/theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { AppText, type AppTextProps } from '../primitives/AppText';
import { getDirectionProps } from '../theme/directionProps';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export interface RollingNumberProps extends Omit<AppTextProps, 'children' | 'align'> {
  /** The number as it should read, already formatted: `"8,450 ₪"`. Formatting is the app's job. */
  text: string;
}

/**
 * A number whose changed digits roll from the old value to the new one. It never counts up from
 * zero, so it never shows a wrong figure, and it appears without motion.
 *
 * @example
 * <RollingNumber variant="h5" text={formatMoney(balance)} />
 */
export const RollingNumber = ({ text, style, ...textProps }: RollingNumberProps) => {
  const { directionStyle, webProps } = getDirectionProps('ltr');
  const characterProps = { ...textProps, style: [style, styles.character] };

  return (
    <View
      {...webProps}
      accessible
      accessibilityRole="text"
      accessibilityLabel={text}
      style={[styles.root, directionStyle]}
    >
      {splitRollingText(text).map(({ key, character, digit }) =>
        digit === null ? (
          <AppText key={`symbol-${key}`} {...characterProps}>
            {character === ' ' ? '\u00a0' : character}
          </AppText>
        ) : (
          <RollingDigit key={`digit-${key}`} digit={digit} characterProps={characterProps} />
        )
      )}
    </View>
  );
};

interface RollingDigitProps {
  digit: number;
  characterProps: AppTextProps;
}

const RollingDigit = ({ digit, characterProps }: RollingDigitProps) => {
  const reduceMotion = useReducedMotion();
  const [position] = useState(() => new Animated.Value(digit));
  const [lineHeight, setLineHeight] = useState(0);
  const shownDigit = useRef(digit);

  useEffect(() => {
    if (shownDigit.current === digit) {
      return;
    }

    shownDigit.current = digit;
    // No cleanup: the next roll takes over from wherever this one is.
    Animated.timing(position, {
      toValue: digit,
      duration: reduceMotion ? 0 : digitRollDuration,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [digit, position, reduceMotion]);

  const isMeasured = lineHeight > 0;

  return (
    <View
      style={styles.digit}
      onLayout={({ nativeEvent }) => setLineHeight(nativeEvent.layout.height)}
    >
      {/* Plain text until the line is measured; then it only keeps the digit's width. */}
      <AppText {...characterProps} style={[characterProps.style, isMeasured && styles.hidden]}>
        {digit}
      </AppText>
      {isMeasured && (
        <Animated.View
          style={[
            styles.reel,
            { transform: [{ translateY: Animated.multiply(position, -lineHeight) }] },
          ]}
        >
          {DIGITS.map(value => (
            <AppText
              key={value}
              {...characterProps}
              style={[characterProps.style, { height: lineHeight }]}
            >
              {value}
            </AppText>
          ))}
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignSelf: 'flex-start' },
  character: { fontVariant: ['tabular-nums'] },
  digit: { overflow: 'hidden' },
  hidden: { opacity: 0 },
  reel: { position: 'absolute', top: 0, start: 0, end: 0 },
});

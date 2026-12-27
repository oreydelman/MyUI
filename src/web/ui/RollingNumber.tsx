import Box, { type BoxProps } from '@mui/material/Box';

import { splitRollingText } from '../../core/motion/rollingText';
import { digitRollDuration } from '../../core/theme/tokens';
import { easing, media } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const;

export type RollingNumberProps = Omit<BoxProps, 'children' | 'dir'> & {
  /** The number as it should read, already formatted: `"8,450 ₪"`. Formatting is the app's job. */
  text: string;
};

/**
 * A number whose changed digits roll from the old value to the new one. It never counts up from
 * zero, so it never shows a wrong figure, and it appears without motion.
 *
 * @example
 * <RollingNumber text={formatMoney(balance)} />
 */
export const RollingNumber = ({ text, sx, ...props }: RollingNumberProps) => (
  <Box
    component="span"
    {...props}
    dir="ltr"
    sx={mergeSx(
      {
        position: 'relative',
        display: 'inline-block',
        whiteSpace: 'pre',
        unicodeBidi: 'isolate',
        fontVariantNumeric: 'tabular-nums',
      },
      sx
    )}
  >
    <Box component="span" sx={visuallyHidden}>
      {text}
    </Box>
    <span aria-hidden>
      {splitRollingText(text).map(({ key, character, digit }) =>
        digit === null ? (
          <span key={`symbol-${key}`}>{character}</span>
        ) : (
          <RollingDigit key={`digit-${key}`} digit={digit} />
        )
      )}
    </span>
  </Box>
);

const RollingDigit = ({ digit }: { digit: number }) => (
  <Box component="span" sx={{ position: 'relative', display: 'inline-block' }}>
    {/* Keeps the width and the baseline of plain text; the reel is drawn over it. */}
    <Box component="span" sx={{ visibility: 'hidden' }}>
      {digit}
    </Box>
    <Box component="span" sx={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <Box
        component="span"
        data-digit={digit}
        style={{ transform: `translateY(-${digit * 10}%)` }}
        sx={{
          position: 'absolute',
          insetInline: 0,
          top: 0,
          height: '1000%',
          display: 'flex',
          flexDirection: 'column',
          transition: `transform ${digitRollDuration}ms ${easing.settle}`,
          [media.reducedMotion]: { transition: 'none' },
        }}
      >
        {DIGITS.map(value => (
          <Box component="span" key={value} sx={{ flex: '1 0 0', textAlign: 'center' }}>
            {value}
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);

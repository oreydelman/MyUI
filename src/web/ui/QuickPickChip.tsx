import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { forwardRef, type ReactNode } from 'react';

import { duration, easing, media, radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export type QuickPickChipProps = Omit<ButtonBaseProps, 'children'> & {
  label: string;
  /** Secondary text after the label, such as a formatted amount. */
  trailing?: ReactNode;
  isActive?: boolean;
  startAdornment?: ReactNode;
};

const transition = ['background-color', 'border-color', 'color']
  .map(property => `${property} ${duration.fast}ms ${easing.standard}`)
  .join(', ');

/**
 * A pill that applies a preset with one tap.
 *
 * @example
 * <QuickPickChip label="Milk" trailing="×2" onClick={() => addPreset('milk')} />
 */
export const QuickPickChip = forwardRef<HTMLButtonElement, QuickPickChipProps>(
  ({ label, trailing, isActive = false, startAdornment, sx, ...props }, ref) => (
    <ButtonBase
      ref={ref}
      aria-pressed={isActive}
      {...props}
      sx={mergeSx(
        {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.5,
          py: 0.75,
          borderRadius: radius.pill,
          border: '1px solid',
          bgcolor: isActive ? 'primary.main' : 'action.hover',
          borderColor: isActive ? 'primary.main' : 'divider',
          color: isActive ? 'primary.contrastText' : 'text.primary',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          transition,
          '&:hover': {
            bgcolor: isActive ? 'primary.main' : 'action.selected',
            borderColor: isActive ? 'primary.main' : 'text.disabled',
          },
          // Keeps the pill's size on touch screens; only the pressable area grows to about 40.
          [media.coarsePointer]: {
            '&::after': { content: '""', position: 'absolute', inset: '-4px 0' },
          },
          [media.reducedMotion]: { transition: 'none' },
        },
        sx
      )}
    >
      {startAdornment}
      <Typography component="span" variant="body2" fontWeight={500}>
        {label}
      </Typography>
      {trailing && (
        <Typography
          component="span"
          variant="body2"
          sx={{ color: isActive ? 'primary.contrastText' : 'text.secondary' }}
        >
          {/* Isolated, so "×2" or a signed number keeps its order inside RTL text. */}
          <bdi>{trailing}</bdi>
        </Typography>
      )}
    </ButtonBase>
  )
);

QuickPickChip.displayName = 'QuickPickChip';

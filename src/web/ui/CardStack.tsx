import Box, { type BoxProps } from '@mui/material/Box';
import { alpha, darken, lighten, type Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { forwardRef, type KeyboardEvent, type ReactNode } from 'react';

import {
  CARD_ASPECT_RATIO,
  CARD_HEADER_HEIGHT,
  CARD_HEIGHT_PERCENT,
  CARD_STRIP_HEIGHT,
} from '../../core/cardStack';
import { media, radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { MetricChip } from './MetricChip';

export interface CardStackItem {
  id: string;
  title: string;
  /** A small label beside the title, such as "Primary". */
  badge?: string;
  /** One line under the title. */
  caption?: ReactNode;
  /** A control at the end of the title row, usually a `MenuTriggerButton`. */
  action?: ReactNode;
  /** `primary` is the brand's dark surface; `neutral` is a quiet grey one. */
  tone?: 'primary' | 'neutral';
  onClick?: () => void;
}

export type CardStackProps = Omit<BoxProps, 'children'> & {
  /** The first item is the front card, fully visible. The rest sit behind it as strips. */
  items: CardStackItem[];
  /** Branding on the front card, bottom end. */
  mark?: ReactNode;
};

const getSurface = (theme: Theme, tone: 'primary' | 'neutral') => {
  const base = tone === 'primary' ? theme.palette.primary.main : theme.palette.grey[700];

  return {
    background: `linear-gradient(140deg, ${darken(base, 0.55)} 0%, ${darken(base, 0.8)} 55%, ${darken(base, 0.65)} 100%)`,
    border: alpha(tone === 'primary' ? theme.palette.primary.light : theme.palette.grey[400], 0.32),
    glow: tone === 'primary' ? alpha(theme.palette.primary.main, 0.14) : 'transparent',
  };
};

const isActivationKey = (event: KeyboardEvent) => event.key === 'Enter' || event.key === ' ';

/**
 * Cards stacked like a wallet: the first is in front and fully visible, the others peek out above it
 * as strips, so nothing needs scrolling or swiping. Cards have the proportions of a bank card.
 *
 * @example
 * <CardStack items={cards} mark={<Logo />} />
 */
export const CardStack = forwardRef<HTMLDivElement, CardStackProps>(
  ({ items, mark, sx, ...props }, ref) => (
    <Box
      ref={ref}
      {...props}
      sx={mergeSx(
        // The front card is first in the DOM so assistive technology reads it first.
        { display: 'flex', flexDirection: 'column-reverse', width: '100%', isolation: 'isolate' },
        sx
      )}
    >
      {items.map((item, index) => {
        const isFront = index === 0;
        const { onClick } = item;

        return (
          <Box
            key={item.id}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
            onClick={onClick}
            onKeyDown={
              onClick
                ? event => {
                    // Keys pressed on controls inside the card belong to those controls.
                    if (event.target === event.currentTarget && isActivationKey(event)) {
                      event.preventDefault();
                      onClick();
                    }
                  }
                : undefined
            }
            sx={theme => {
              const surface = getSurface(theme, item.tone ?? 'primary');
              const shadow = alpha(theme.palette.common.black, 0.4);

              return {
                position: 'relative',
                zIndex: items.length - index,
                width: '100%',
                aspectRatio: String(CARD_ASPECT_RATIO),
                // Pulls this card down behind the one in front, leaving one strip showing.
                marginBottom: isFront
                  ? 0
                  : `calc(${CARD_STRIP_HEIGHT}px - ${CARD_HEIGHT_PERCENT}%)`,
                px: 1.75,
                pt: 1,
                color: theme.palette.common.white,
                background: surface.background,
                border: '1px solid',
                borderColor: surface.border,
                borderRadius: radius.card,
                boxShadow: [
                  `0 -6px 14px ${shadow}`,
                  `0 12px 24px ${shadow}`,
                  `inset 0 1px 0 ${alpha(theme.palette.common.white, 0.14)}`,
                  `0 0 26px ${surface.glow}`,
                ].join(', '),
                transform: isFront ? 'perspective(900px) rotateX(2.5deg)' : undefined,
                transformOrigin: 'center bottom',
                cursor: onClick ? 'pointer' : 'default',
                // A light sheen across the surface.
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 'inherit',
                  pointerEvents: 'none',
                  background: `linear-gradient(115deg, transparent 32%, ${alpha(theme.palette.common.white, 0.1)} 47%, transparent 62%)`,
                },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.light',
                  outlineOffset: 2,
                },
                [media.reducedMotion]: { transition: 'none' },
              };
            }}
          >
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                height: CARD_HEADER_HEIGHT,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Typography component="span" variant="subtitle2" fontWeight={600} noWrap>
                  {item.title}
                </Typography>
                {item.badge && (
                  <MetricChip label={item.badge} color="primary.light" sx={{ flexShrink: 0 }} />
                )}
              </Box>
              {/* The control is taller than the row and centered on it, so it can't change the strip height. */}
              <Box
                sx={theme => ({
                  display: 'flex',
                  alignItems: 'center',
                  height: CARD_HEADER_HEIGHT,
                  flexShrink: 0,
                  // The surface is dark in every color mode, so controls on it must be light.
                  '& .MuiIconButton-root': {
                    color: alpha(theme.palette.common.white, 0.85),
                    borderColor: alpha(theme.palette.common.white, 0.22),
                  },
                })}
              >
                {item.action}
              </Box>
            </Box>
            {item.caption && (
              <Typography
                component="div"
                variant="caption"
                noWrap
                sx={theme => ({
                  position: 'relative',
                  color: alpha(theme.palette.common.white, 0.72),
                  maxWidth: 'calc(100% - 52px)',
                })}
              >
                {item.caption}
              </Typography>
            )}
            {isFront && (
              <Box
                sx={{
                  position: 'absolute',
                  insetInline: 16,
                  insetBlockEnd: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Box
                  aria-hidden
                  sx={theme => ({
                    width: 40,
                    height: 30,
                    borderRadius: '6px',
                    background: `linear-gradient(135deg, ${lighten(theme.palette.warning.light, 0.5)}, ${darken(theme.palette.warning.main, 0.15)})`,
                    boxShadow: `inset 0 0 0 1px ${alpha(theme.palette.common.black, 0.25)}`,
                  })}
                />
                {mark && (
                  <Box
                    aria-hidden
                    sx={{ color: 'primary.light', display: 'flex', alignItems: 'center' }}
                  >
                    {mark}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  )
);

CardStack.displayName = 'CardStack';

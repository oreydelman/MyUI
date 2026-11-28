import Card, { type CardProps } from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { useTheme } from '@mui/material/styles';
import { forwardRef, type ReactNode } from 'react';

import { duration, easing, media } from '../theme/tokens';
import { resolveThemeColor, type ThemeColor } from '../utils/color';
import { mergeSx } from '../utils/sx';

export type ClickableCardProps = Omit<CardProps, 'onClick'> & {
  /** Usually opens the editor. */
  onClick: () => void;
  /** Border color on hover, e.g. the entity's own color. */
  accentColor?: ThemeColor;
  children: ReactNode;
};

const transition = ['transform', 'border-color']
  .map(property => `${property} ${duration.base}ms ${easing.standard}`)
  .join(', ');

/**
 * An entity card: click to edit, with secondary actions behind a `MenuTriggerButton` inside it.
 *
 * @example
 * <ClickableCard onClick={edit}><Row><IconFrame />…<MenuTriggerButton /></Row></ClickableCard>
 */
export const ClickableCard = forwardRef<HTMLDivElement, ClickableCardProps>(
  ({ onClick, accentColor = 'primary', children, sx, ...props }, ref) => {
    const theme = useTheme();
    const accent = resolveThemeColor(theme, accentColor);

    return (
      <Card
        ref={ref}
        role="button"
        tabIndex={0}
        {...props}
        onClick={onClick}
        onKeyDown={event => {
          // Keys pressed on controls inside the card belong to those controls.
          if (event.target !== event.currentTarget) {
            return;
          }

          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onClick();
          }
        }}
        sx={mergeSx(
          {
            border: '1px solid',
            borderColor: 'divider',
            cursor: 'pointer',
            transition,
            '&:focus-visible': { outline: `2px solid ${accent}`, outlineOffset: 2 },
            [media.canHover]: {
              '&:hover': { transform: 'translateY(-2px)', borderColor: accent },
            },
            [media.reducedMotion]: { transition: 'none' },
          },
          sx
        )}
      >
        <CardContent sx={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
          {children}
        </CardContent>
      </Card>
    );
  }
);

ClickableCard.displayName = 'ClickableCard';

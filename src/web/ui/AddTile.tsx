import type { SvgIconComponent } from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { forwardRef } from 'react';

import { duration, easing, media, radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export type AddTileProps = Omit<ButtonBaseProps, 'children' | 'onClick'> & {
  /** What gets added: "New account". */
  label: string;
  onClick: () => void;
  /** `tile` fills one cell of a grid; `bar` is a full-width row. */
  variant?: 'tile' | 'bar';
  /** A short hint after the label. Only shown on a `bar`. */
  description?: string;
  icon?: SvgIconComponent;
};

const transition = ['background-color', 'border-color']
  .map(property => `${property} ${duration.base}ms ${easing.standard}`)
  .join(', ');

/**
 * A dashed outline where the next item would go. It sits inside the list or grid it adds to.
 *
 * @example
 * <CardGrid>{accounts.map(…)}<AddTile label="New account" onClick={openCreate} /></CardGrid>
 */
export const AddTile = forwardRef<HTMLButtonElement, AddTileProps>(
  ({ label, onClick, variant = 'tile', description, icon: Icon = AddIcon, sx, ...props }, ref) => {
    const isBar = variant === 'bar';

    return (
      <ButtonBase
        ref={ref}
        {...props}
        onClick={onClick}
        sx={mergeSx(
          theme => ({
            width: '100%',
            height: isBar ? undefined : '100%',
            minHeight: isBar ? 56 : 64,
            px: 2,
            gap: isBar ? 1.25 : 0.75,
            flexDirection: isBar ? 'row' : 'column',
            border: '1px dashed',
            borderColor: alpha(theme.palette.text.secondary, 0.4),
            borderRadius: radius.card,
            color: 'primary.main',
            transition,
            '&.Mui-focusVisible': {
              outline: '2px solid',
              outlineColor: 'primary.main',
              outlineOffset: 2,
            },
            [media.canHover]: {
              '&:hover': { backgroundColor: 'action.hover', borderColor: 'primary.main' },
            },
            [media.reducedMotion]: { transition: 'none' },
          }),
          sx
        )}
      >
        <Icon sx={{ fontSize: 20 }} />
        <Typography
          component="span"
          variant="body2"
          fontWeight={600}
          noWrap
          sx={{ maxWidth: '100%' }}
        >
          {label}
        </Typography>
        {isBar && description && (
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: { xs: 'none', sm: 'inline' } }}
          >
            {description}
          </Typography>
        )}
      </ButtonBase>
    );
  }
);

AddTile.displayName = 'AddTile';

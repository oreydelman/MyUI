import ButtonBase from '@mui/material/ButtonBase';
import type { SxProps, Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { Column } from '../layout/Column';
import { Row } from '../layout/Row';
import { pressStyles } from '../theme/press';
import { duration, easing, radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Leading visual, usually an `IconFrame`. */
  icon?: ReactNode;
  /** Emphasized trailing value. It never shrinks. */
  value?: ReactNode;
  /** Makes the whole row a button. Don't put other controls in a clickable row. */
  onClick?: () => void;
  /** Control after the value, for rows without `onClick`. */
  endAction?: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * One row of a list: icon, title and subtitle, trailing value.
 *
 * @example
 * <ListRow icon={<IconFrame icon={PetsIcon} />} title="Feed the cat" subtitle="Daily" onClick={open} />
 */
export const ListRow = ({ title, subtitle, icon, value, onClick, endAction, sx }: ListRowProps) => {
  const content = (
    <>
      {icon}
      <Column sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" variant="body2" fontWeight={500} noWrap>
          {title}
        </Typography>
        {subtitle && (
          <Typography component="span" variant="caption" color="text.secondary" noWrap>
            {subtitle}
          </Typography>
        )}
      </Column>
      {value !== undefined && (
        <Typography component="span" variant="body1" fontWeight={700} sx={{ flexShrink: 0 }}>
          {value}
        </Typography>
      )}
      {endAction}
    </>
  );
  const style = {
    width: '100%',
    gap: 1.5,
    px: 1,
    py: 0.75,
    minHeight: sizes.touchTarget,
    alignItems: 'center',
    borderRadius: radius.control,
  };

  if (!onClick) {
    return <Row sx={mergeSx(style, sx)}>{content}</Row>;
  }

  return (
    <ButtonBase
      onClick={onClick}
      sx={mergeSx(
        style,
        {
          justifyContent: 'flex-start',
          textAlign: 'start',
          transition: `background-color ${duration.base}ms ${easing.standard}`,
          '&:hover, &.Mui-focusVisible': { backgroundColor: 'action.hover' },
        },
        pressStyles.row,
        sx
      )}
    >
      {content}
    </ButtonBase>
  );
};

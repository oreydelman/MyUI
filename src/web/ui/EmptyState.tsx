import type { SvgIconComponent } from '@mui/icons-material';
import Button, { type ButtonProps } from '@mui/material/Button';
import Card, { type CardProps } from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

import { Column } from '../layout/Column';
import { Row } from '../layout/Row';
import { radius } from '../theme/tokens';
import { mergeSx } from '../utils/sx';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  /** Defaults to `contained`. Use `outlined` to go back from a filtered view. */
  variant?: ButtonProps['variant'];
  icon?: ReactNode;
  /** Extra attributes of the button, e.g. a `data-*` hook for a guided tour. */
  buttonProps?: Omit<ButtonProps, 'onClick' | 'variant' | 'children' | 'startIcon'> &
    Record<`data-${string}`, string>;
}

export interface EmptyStateProps extends Omit<CardProps, 'title' | 'variant'> {
  /** Left out for a compact panel that is only words and a button. */
  icon?: SvgIconComponent;
  /** Say what is missing. */
  title: string;
  /** Say what the thing is for and what to do next. */
  description?: string;
  action?: EmptyStateAction;
  /** For "nothing matches your filter": greys the icon. */
  isMuted?: boolean;
  /** `page` is a dashed card; `inline` sits inside an existing card. */
  variant?: 'page' | 'inline';
  /** `start` left-aligns a compact invitation, such as one that sits beside a card. */
  align?: 'center' | 'start';
  /** Extra content under the action, or a custom action instead of `action`. */
  children?: ReactNode;
}

/**
 * What a data region shows when it has nothing: icon, explanation and one next step.
 *
 * @example
 * <EmptyState icon={TaskIcon} title="No tasks yet"
 *   description="Add your first task so everyone sees what's due."
 *   action={{ label: 'Add task', onClick: openCreate }} />
 */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  isMuted = false,
  variant = 'page',
  align = 'center',
  children,
  sx,
  ...props
}: EmptyStateProps) => {
  const isPage = variant === 'page';
  const isStart = align === 'start';

  const content = (
    <Column
      spacing={isPage ? 2 : 1.5}
      alignItems={isStart ? 'flex-start' : 'center'}
      sx={{ textAlign: isStart ? 'start' : 'center' }}
    >
      {!Icon ? null : isPage ? (
        <Row
          alignItems="center"
          justifyContent="center"
          sx={{ width: 64, height: 64, borderRadius: '50%', backgroundColor: 'action.hover' }}
        >
          <Icon sx={{ fontSize: 32, color: isMuted ? 'text.secondary' : 'primary.main' }} />
        </Row>
      ) : (
        <Icon sx={{ fontSize: 40, color: 'text.secondary' }} />
      )}
      <Typography variant={isPage ? 'h6' : 'subtitle1'} fontWeight={600}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 480 }}>
          {description}
        </Typography>
      )}
      {action && (
        <Button
          {...action.buttonProps}
          variant={action.variant ?? 'contained'}
          startIcon={action.icon}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
      {children}
    </Column>
  );

  if (!isPage) {
    return (
      <Column flex={1} justifyContent="center" sx={mergeSx({ py: 3 }, sx)}>
        {content}
      </Column>
    );
  }

  return (
    <Card
      {...props}
      sx={mergeSx(
        {
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: radius.control,
          boxShadow: 'none',
          flexShrink: 0,
        },
        sx
      )}
    >
      <CardContent
        sx={isStart ? { py: 3, px: { xs: 2.5, sm: 4 } } : { py: { xs: 5, sm: 7 }, px: 3 }}
      >
        {content}
      </CardContent>
    </Card>
  );
};

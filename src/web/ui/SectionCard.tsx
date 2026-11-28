import Card, { type CardProps } from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { forwardRef, type ReactNode } from 'react';

import { Row } from '../layout/Row';
import { mergeSx } from '../utils/sx';

export type SectionCardProps = Omit<CardProps, 'title'> & {
  title: string;
  /** Slot at the end of the header, usually a `ViewAllLink` shown only when there is data. */
  action?: ReactNode;
  children: ReactNode;
};

/**
 * A titled card that holds one section of a page.
 *
 * @example
 * <SectionCard title="Today" action={<ViewAllLink to="/tasks" />}>{rows}</SectionCard>
 */
export const SectionCard = forwardRef<HTMLDivElement, SectionCardProps>(
  ({ title, action, children, sx, ...props }, ref) => (
    <Card
      ref={ref}
      {...props}
      sx={mergeSx({ display: 'flex', flexDirection: 'column', gap: 2, p: { xs: 2, sm: 2.5 } }, sx)}
    >
      <Row alignItems="center" justifyContent="space-between" spacing={2}>
        <Typography variant="h5" component="h2" noWrap sx={{ minWidth: 0 }}>
          {title}
        </Typography>
        {action}
      </Row>
      {children}
    </Card>
  )
);

SectionCard.displayName = 'SectionCard';

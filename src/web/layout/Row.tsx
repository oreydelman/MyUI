import Stack, { type StackProps } from '@mui/material/Stack';
import { forwardRef } from 'react';

export type RowProps = StackProps;

/**
 * Horizontal flex container. Use it instead of `Box`, `div` or `Stack`.
 *
 * @example
 * <Row spacing={1} alignItems="center"><Icon /><Typography>Title</Typography></Row>
 */
export const Row = forwardRef<HTMLDivElement, RowProps>(({ children, ...props }, ref) => (
  <Stack ref={ref} {...props} direction="row">
    {children}
  </Stack>
));

Row.displayName = 'Row';

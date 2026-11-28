import Stack, { type StackProps } from '@mui/material/Stack';
import { forwardRef } from 'react';

export type ColumnProps = StackProps;

/**
 * Vertical flex container. Use it instead of `Box`, `div` or `Stack`.
 *
 * @example
 * <Column spacing={2}><TextInput name="title" label="Title" /></Column>
 */
export const Column = forwardRef<HTMLDivElement, ColumnProps>(({ children, ...props }, ref) => (
  <Stack ref={ref} direction="column" {...props}>
    {children}
  </Stack>
));

Column.displayName = 'Column';

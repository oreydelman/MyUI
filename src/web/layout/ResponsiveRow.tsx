import Stack, { type StackProps } from '@mui/material/Stack';
import { forwardRef } from 'react';

import { useIsMobile } from '../hooks/breakpoints';

export type ResponsiveRowProps = Omit<StackProps, 'direction'>;

/**
 * A row from `sm` up that stacks into a column on phones.
 *
 * @example
 * <ResponsiveRow spacing={2}><SearchField /><SegmentedToggle {...range} /></ResponsiveRow>
 */
export const ResponsiveRow = forwardRef<HTMLDivElement, ResponsiveRowProps>((props, ref) => {
  const isMobile = useIsMobile();

  return <Stack ref={ref} alignItems="center" {...props} direction={isMobile ? 'column' : 'row'} />;
});

ResponsiveRow.displayName = 'ResponsiveRow';

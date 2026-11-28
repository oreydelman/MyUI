import { forwardRef } from 'react';

import { Column, type ColumnProps } from './Column';

export type CenterProps = ColumnProps;

/**
 * Centers its children on both axes and fills the space its parent gives it.
 *
 * @example
 * <Center><CircularProgress /></Center>
 */
export const Center = forwardRef<HTMLDivElement, CenterProps>((props, ref) => (
  <Column ref={ref} flex={1} alignItems="center" justifyContent="center" {...props} />
));

Center.displayName = 'Center';

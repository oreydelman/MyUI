import Link, { type LinkProps } from '@mui/material/Link';
import { forwardRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';

import { useLabels } from '../../core/labels/MyUIProvider';
import { mergeSx } from '../utils/sx';

export type ViewAllLinkProps = Omit<LinkProps, 'href' | 'children'> & {
  to: string;
  /** Defaults to the `viewAll` label. */
  label?: string;
};

/**
 * The small "See all" link in a section header.
 *
 * @example
 * <ViewAllLink to="/tasks" />
 */
export const ViewAllLink = forwardRef<HTMLAnchorElement, ViewAllLinkProps>(
  ({ to, label, sx, ...props }, ref) => {
    const labels = useLabels();

    return (
      <Link
        ref={ref}
        component={RouterLink}
        to={to}
        underline="hover"
        {...props}
        sx={mergeSx(
          { flexShrink: 0, whiteSpace: 'nowrap', fontSize: '0.8125rem', fontWeight: 600 },
          sx
        )}
      >
        {label ?? labels.viewAll}
      </Link>
    );
  }
);

ViewAllLink.displayName = 'ViewAllLink';

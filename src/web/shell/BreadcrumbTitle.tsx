import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

import type { Breadcrumb } from '../../core/pageHeader/PageHeaderContext';

const textSx = { typography: 'h6', whiteSpace: 'nowrap' } as const;

/**
 * The top bar title, after the pages above it. Those are quiet links; the current page is bold.
 *
 * @example
 * <BreadcrumbTitle title="New bill" breadcrumbs={[{ label: 'Bills', onPress: openBills }]} />
 */
export const BreadcrumbTitle = ({
  title,
  breadcrumbs,
}: {
  title: string;
  breadcrumbs: readonly Breadcrumb[];
}) => (
  <Breadcrumbs sx={{ mx: 1.5, flexShrink: 0 }}>
    {breadcrumbs.map(crumb => (
      <Link
        key={crumb.label}
        component="button"
        type="button"
        underline="hover"
        color="text.secondary"
        onClick={crumb.onPress}
        sx={textSx}
      >
        {crumb.label}
      </Link>
    ))}
    <Typography component="h1" color="text.primary" sx={{ ...textSx, fontWeight: 700 }}>
      {title}
    </Typography>
  </Breadcrumbs>
);

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { type MouseEvent, useState } from 'react';

import { useLabels } from '../../core/labels/MyUIProvider';
import { duration, radius, sizes } from '../theme/tokens';
import { mergeSx } from '../utils/sx';
import { ActionMenu, type ActionMenuItem } from './ActionMenu';
import { Avatar } from './Avatar';

export interface AccountMenuProps {
  name: string;
  /** A short tag under the name, such as a plan. Hidden when compact. */
  badge?: string;
  /** Shown at the top of the menu, under "Signed in as". */
  email?: string;
  photoSrc?: string | null;
  items: ActionMenuItem[];
  /** Avatar only, e.g. in a collapsed sidebar. */
  isCompact?: boolean;
}

/**
 * The signed-in user's avatar and name. Opens a menu of account actions above itself.
 *
 * @example
 * <AccountMenu name={user.name} email={user.email} photoSrc={user.picture}
 *   items={[{ label: 'Log out', color: 'error', hasDivider: true, onClick: logout }]} />
 */
export const AccountMenu = ({
  name,
  badge,
  email,
  photoSrc,
  items,
  isCompact = false,
}: AccountMenuProps) => {
  const labels = useLabels();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const openMenu = (event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);
  const closeMenu = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        onClick={openMenu}
        aria-label={isCompact ? name : undefined}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        sx={mergeSx({
          display: 'flex',
          justifyContent: 'flex-start',
          gap: 1.5,
          p: 1,
          borderRadius: radius.row,
          textAlign: 'start',
          transition: `background-color ${duration.base}ms ease`,
          '&:hover, &.Mui-focusVisible': { backgroundColor: 'action.selected' },
        })}
      >
        {/* The visible name already labels the button, so the photo stays decorative. */}
        <Box component="span" aria-hidden sx={{ display: 'flex' }}>
          <Avatar
            src={photoSrc}
            name={name}
            isHighlighted
            sx={{ width: sizes.touchTarget, height: sizes.touchTarget }}
          />
        </Box>
        {!isCompact && (
          // The badge sits under the name, so it never takes width the name needs.
          <Box
            component="span"
            sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}
          >
            <Typography noWrap title={name} sx={{ maxWidth: '100%' }}>
              {name}
            </Typography>
            {badge && (
              <Typography
                component="span"
                variant="caption"
                noWrap
                sx={{
                  px: 1,
                  fontWeight: 600,
                  lineHeight: 1.6,
                  color: 'primary.contrastText',
                  bgcolor: 'primary.main',
                  borderRadius: radius.pill,
                }}
              >
                {badge}
              </Typography>
            )}
          </Box>
        )}
      </ButtonBase>
      <ActionMenu
        anchorEl={anchor}
        open={!!anchor}
        onClose={closeMenu}
        items={items}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        slotProps={{ paper: { sx: { minWidth: 200 } } }}
        header={
          email && (
            <>
              <Typography variant="body2" color="text.disabled">
                {labels.signedInAs}
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {email}
              </Typography>
            </>
          )
        }
      />
    </>
  );
};

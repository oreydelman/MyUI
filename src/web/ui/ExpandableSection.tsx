import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Collapse from '@mui/material/Collapse';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { type ReactNode, useState } from 'react';

import { duration, easing, media, radius, sizes } from '../theme/tokens';

export interface ExpandableSectionProps {
  title: string;
  children: ReactNode;
  /** Controls the section from outside. Pair with `onToggle`. */
  isExpanded?: boolean;
  onToggle?: () => void;
  defaultExpanded?: boolean;
}

/**
 * A quiet section header that shows and hides its content.
 *
 * @example
 * <ExpandableSection title="Advanced"><SettingsRow … /></ExpandableSection>
 */
export const ExpandableSection = ({
  title,
  children,
  isExpanded,
  onToggle,
  defaultExpanded = false,
}: ExpandableSectionProps) => {
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const expanded = isExpanded ?? ownExpanded;

  const toggle = () => {
    setOwnExpanded(!expanded);
    onToggle?.();
  };

  return (
    <>
      <ListItemButton
        aria-expanded={expanded}
        onClick={toggle}
        sx={{
          flexGrow: 0,
          minHeight: sizes.touchTarget,
          px: 2,
          borderRadius: radius.row,
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="caption" fontWeight={600} color="text.secondary">
          {title}
        </Typography>
        <ExpandMoreIcon
          sx={{
            fontSize: 18,
            color: 'text.secondary',
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: `transform ${duration.base}ms ${easing.standard}`,
            [media.reducedMotion]: { transition: 'none' },
          }}
        />
      </ListItemButton>
      <Collapse in={expanded} unmountOnExit>
        {children}
      </Collapse>
    </>
  );
};

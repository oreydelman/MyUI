import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';

import { duration, easing, media } from '../../theme/tokens';
import { getSectionToggleStyle } from './styles';

interface SectionTitleToggleProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
}

export const SectionTitleToggle = ({ title, isOpen, onToggle }: SectionTitleToggleProps) => (
  <ListItemButton aria-expanded={isOpen} onClick={onToggle} sx={getSectionToggleStyle()}>
    <Typography variant="caption" fontWeight={600} color="text.secondary" noWrap>
      {title}
    </Typography>
    <ExpandMoreIcon
      sx={{
        fontSize: 18,
        color: 'text.secondary',
        transform: isOpen ? 'rotate(180deg)' : 'none',
        transition: `transform ${duration.base}ms ${easing.standard}`,
        [media.reducedMotion]: { transition: 'none' },
      }}
    />
  </ListItemButton>
);

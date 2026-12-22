import type { SvgIconComponent } from '@mui/icons-material';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';

import { getSettingsSectionButtonStyle } from './settingsDialogStyles';

interface SettingsSectionButtonProps {
  icon: SvgIconComponent;
  label: string;
  isActive: boolean;
  selectSection: () => void;
}

/** One section in the side list of `SettingsDialog`. */
export const SettingsSectionButton = ({
  icon: Icon,
  label,
  isActive,
  selectSection,
}: SettingsSectionButtonProps) => (
  <ListItemButton
    aria-current={isActive ? 'true' : undefined}
    onClick={selectSection}
    sx={getSettingsSectionButtonStyle(isActive)}
  >
    <Icon fontSize="small" color={isActive ? 'primary' : 'inherit'} />
    <Typography variant="body2" fontWeight={isActive ? 600 : 500}>
      {label}
    </Typography>
  </ListItemButton>
);

import { useState } from 'react';
import { Pressable } from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';

interface SettingsSectionButtonProps {
  icon: IconSource;
  label: string;
  isActive: boolean;
  selectSection: () => void;
}

/** One section in the side list of `SettingsDialog`. */
export const SettingsSectionButton = ({
  icon,
  label,
  isActive,
  selectSection,
}: SettingsSectionButtonProps) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const idleBackground = isHovered ? theme.colors.action.hover : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={selectSection}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing(1.5),
        minHeight: 40,
        paddingVertical: theme.spacing(1),
        paddingHorizontal: theme.spacing(1.5),
        borderRadius: theme.radius.control,
        backgroundColor: isActive ? alpha(theme.colors.primary.main, 0.14) : idleBackground,
      }}
    >
      <Icon icon={icon} size={20} color={isActive ? 'primary' : 'text.secondary'} />
      <AppText
        variant="body2"
        weight={isActive ? 'semibold' : 'medium'}
        color={isActive ? 'text.primary' : 'text.secondary'}
        style={{ flex: 1 }}
      >
        {label}
      </AppText>
    </Pressable>
  );
};

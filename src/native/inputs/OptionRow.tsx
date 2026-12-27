import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { getPressTint } from '../theme/color';
import { alpha } from '../theme/color';

interface OptionRowProps {
  label?: string;
  /** Shown instead of `label`. */
  content?: ReactNode;
  isSelected: boolean;
  disabled?: boolean;
  role: 'button' | 'checkbox';
  onPress: () => void;
}

/** One pressable choice in a selection sheet. */
export const OptionRow = ({
  label,
  content,
  isSelected,
  disabled = false,
  role,
  onPress,
}: OptionRowProps) => {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={
        role === 'checkbox' ? { checked: isSelected, disabled } : { selected: isSelected, disabled }
      }
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          gap: theme.spacing(1),
          minHeight: theme.sizes.buttonHeightLarge,
          paddingHorizontal: theme.spacing(1.5),
          borderRadius: theme.radius.control,
          backgroundColor: isSelected
            ? alpha(theme.colors.primary.main, 0.16)
            : pressed
              ? getPressTint(theme)
              : 'transparent',
        },
      ]}
    >
      <View style={styles.body}>
        {content ?? (
          <AppText color={disabled ? 'text.disabled' : isSelected ? 'primary' : 'text.primary'}>
            {label}
          </AppText>
        )}
      </View>
      {isSelected && <Icon icon="checkmark" color="primary" />}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  body: { flex: 1, minWidth: 0 },
});

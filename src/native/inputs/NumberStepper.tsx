import { Pressable, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';

export interface NumberStepperProps {
  onStep: (direction: 1 | -1) => void;
  canIncrease: boolean;
  canDecrease: boolean;
}

// Short buttons fit the field's height; the slop keeps each one easy to hit.
const HIT_SLOP = { top: 6, bottom: 6, left: 8, right: 8 };

/** The up and down arrows at the end of a number field. */
export const NumberStepper = ({ onStep, canIncrease, canDecrease }: NumberStepperProps) => {
  const theme = useTheme();
  const labels = useLabels();

  const renderButton = (direction: 1 | -1, enabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction === 1 ? labels.increase : labels.decrease}
      accessibilityState={{ disabled: !enabled }}
      disabled={!enabled}
      hitSlop={HIT_SLOP}
      onPress={() => onStep(direction)}
      style={({ pressed }) => ({
        width: 28,
        height: 20,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: enabled ? 1 : 0.35,
        backgroundColor: pressed ? alpha(theme.colors.primary.main, 0.12) : 'transparent',
      })}
    >
      <Icon
        icon={direction === 1 ? 'chevron-up' : 'chevron-down'}
        size={16}
        color="text.secondary"
      />
    </Pressable>
  );

  return (
    <View>
      {renderButton(1, canIncrease)}
      {renderButton(-1, canDecrease)}
    </View>
  );
};

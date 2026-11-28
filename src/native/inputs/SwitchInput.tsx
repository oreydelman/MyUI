import { type ComponentRef, forwardRef } from 'react';
import { Pressable, StyleSheet, Switch, View, type ViewProps } from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { FieldMessage, type FieldProps, getFieldMessage } from './field';

export interface SwitchInputProps extends Pick<FieldProps, 'error' | 'containerStyle'> {
  label: string;
  /** A second line under the label. */
  helper?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  testID?: ViewProps['testID'];
}

/**
 * A settings-style row: label and helper text, switch at the end. Pressing the row toggles it.
 *
 * @example
 * <SwitchInput label="Remind me" helper="The evening before" value={remind} onChange={setRemind} />
 */
export const SwitchInput = forwardRef<ComponentRef<typeof Switch>, SwitchInputProps>(
  ({ label, helper, value, onChange, disabled = false, error, containerStyle, testID }, ref) => {
    const theme = useTheme();

    return (
      <View style={containerStyle} testID={testID}>
        <Pressable
          accessible={false}
          disabled={disabled}
          onPress={() => onChange(!value)}
          style={[
            styles.row,
            {
              gap: theme.spacing(2),
              minHeight: theme.sizes.touchTarget,
              paddingVertical: theme.spacing(0.5),
            },
          ]}
        >
          <View style={styles.text}>
            <AppText
              variant="body2"
              weight="semibold"
              color={disabled ? 'text.disabled' : 'text.primary'}
            >
              {label}
            </AppText>
            {Boolean(helper) && (
              <AppText variant="caption" color="text.secondary">
                {helper}
              </AppText>
            )}
          </View>
          <Switch
            ref={ref}
            value={value}
            onValueChange={onChange}
            disabled={disabled}
            accessibilityLabel={label}
            accessibilityHint={getFieldMessage({ error, helperText: helper })}
            trackColor={{
              false: theme.colors.action.disabledBackground,
              true: alpha(theme.colors.primary.main, 0.5),
            }}
            thumbColor={value ? theme.colors.primary.main : theme.colors.text.secondary}
            ios_backgroundColor={theme.colors.action.disabledBackground}
          />
        </Pressable>
        <FieldMessage error={error} />
      </View>
    );
  }
);

SwitchInput.displayName = 'SwitchInput';

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  text: { flex: 1, minWidth: 0 },
});

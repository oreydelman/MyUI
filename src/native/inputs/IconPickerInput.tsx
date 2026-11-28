import { type ComponentRef, forwardRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { alpha } from '../theme/color';
import { type FieldProps, PickerField } from './field';
import { Input } from './Input';

export interface IconPickerInputProps extends FieldProps {
  /** The stored icon name. While empty, `defaultIcon` or the first icon is shown. */
  value: string | null | undefined;
  onChange: (name: string) => void;
  /** The choices, keyed by the name that is stored. */
  icons: Record<string, IconSource>;
  defaultIcon?: string;
  /** Title of the sheet. Defaults to the `chooseIcon` label. */
  dialogTitle?: string;
  disabled?: boolean;
  /** Runs when the sheet closes. */
  onBlur?: () => void;
}

const FALLBACK_ICON: IconSource = 'shapes-outline';
const CELL_SIZE = 48;

interface IconGridProps {
  icons: Record<string, IconSource>;
  selected: string;
  onSelect: (name: string) => void;
}

const IconGrid = ({ icons, selected, onSelect }: IconGridProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const [search, setSearch] = useState('');
  const names = Object.keys(icons).filter(name =>
    name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <DialogContent>
      <Input
        value={search}
        onChangeText={setSearch}
        placeholder={labels.search}
        autoCapitalize="none"
        autoCorrect={false}
        startAdornment={<Icon icon="search" color="text.secondary" />}
      />
      {names.length === 0 ? (
        <AppText variant="body2" color="text.secondary">
          {labels.noOptions}
        </AppText>
      ) : (
        <View style={[styles.grid, { gap: theme.spacing(1) }]}>
          {names.map(name => {
            const isSelected = name === selected;

            return (
              <Pressable
                key={name}
                accessibilityRole="button"
                accessibilityLabel={name}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(name)}
                style={({ pressed }) => [
                  styles.cell,
                  {
                    borderRadius: theme.radius.row,
                    borderColor: isSelected ? theme.colors.primary.main : 'transparent',
                    backgroundColor:
                      isSelected || pressed
                        ? alpha(theme.colors.primary.main, 0.16)
                        : 'transparent',
                  },
                ]}
              >
                <Icon
                  icon={icons[name]}
                  size={28}
                  color={isSelected ? 'primary' : 'text.secondary'}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </DialogContent>
  );
};

/**
 * A field that stores an icon name, picked from a searchable sheet.
 *
 * @example
 * <IconPickerInput label="Icon" value={icon} onChange={setIcon}
 *   icons={{ Home: 'home', Pets: 'paw' }} />
 */
export const IconPickerInput = forwardRef<ComponentRef<typeof View>, IconPickerInputProps>(
  ({ value, onChange, icons, defaultIcon, dialogTitle, disabled, onBlur, ...field }, ref) => {
    const labels = useLabels();
    const [isOpen, setIsOpen] = useState(false);
    const shown = value || defaultIcon || Object.keys(icons)[0] || '';
    const title = dialogTitle ?? labels.chooseIcon;

    const close = () => {
      setIsOpen(false);
      onBlur?.();
    };

    return (
      <>
        <PickerField
          ref={ref}
          {...field}
          valueText={shown}
          placeholder={title}
          disabled={disabled}
          isOpen={isOpen}
          onPress={() => setIsOpen(true)}
          startAdornment={<Icon icon={icons[shown] ?? FALLBACK_ICON} size={24} />}
          icon="chevron-down"
        />
        {isOpen && (
          <AppDialog isOpen closeDialog={close} title={title} maxWidth="sm">
            <IconGrid
              icons={icons}
              selected={shown}
              onSelect={name => {
                onChange(name);
                close();
              }}
            />
          </AppDialog>
        )}
      </>
    );
  }
);

IconPickerInput.displayName = 'IconPickerInput';

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

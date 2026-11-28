import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  Fragment,
  type ReactElement,
  type ReactNode,
  type Ref,
  useState,
} from 'react';
import type { View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { useTheme } from '../theme/AppThemeProvider';
import { type FieldProps, PickerField } from './field';
import { OptionRow } from './OptionRow';

export interface SelectOption<TValue extends string | number = string> {
  value: TValue;
  label: string;
  /** Rich row, shown instead of `label`. */
  content?: ReactNode;
  disabled?: boolean;
}

export interface SelectOptionGroup<TValue extends string | number = string> {
  /** Groups without a label are separated by a divider only. */
  label?: string;
  options: SelectOption<TValue>[];
}

export interface SelectInputProps<TValue extends string | number = string> extends FieldProps {
  value: TValue | null | undefined;
  onChange: (value: TValue) => void;
  /** A flat list of choices. Pass this or `groups`. */
  options?: SelectOption<TValue>[];
  /** Choices split under headers. */
  groups?: SelectOptionGroup<TValue>[];
  placeholder?: string;
  disabled?: boolean;
  /** Title of the sheet. Defaults to `label`. */
  dialogTitle?: string;
  /** Runs when the sheet closes. */
  onBlur?: () => void;
}

const SelectInputBase = <TValue extends string | number>(
  {
    value,
    onChange,
    options,
    groups,
    placeholder,
    disabled,
    dialogTitle,
    onBlur,
    ...field
  }: SelectInputProps<TValue>,
  ref: ForwardedRef<ComponentRef<typeof View>>
) => {
  const theme = useTheme();
  const labels = useLabels();
  const [isOpen, setIsOpen] = useState(false);
  const allGroups: SelectOptionGroup<TValue>[] = groups ?? [{ options: options ?? [] }];
  const selected = allGroups.flatMap(group => group.options).find(item => item.value === value);
  const isEmpty = allGroups.every(group => group.options.length === 0);

  const close = () => {
    setIsOpen(false);
    onBlur?.();
  };

  return (
    <>
      <PickerField
        ref={ref}
        {...field}
        valueText={selected?.label ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        isOpen={isOpen}
        onPress={() => setIsOpen(true)}
        icon="chevron-down"
      />
      {isOpen && (
        <AppDialog isOpen closeDialog={close} title={dialogTitle ?? field.label ?? ''}>
          <DialogContent style={{ gap: theme.spacing(0.5) }}>
            {isEmpty ? (
              <AppText variant="body2" color="text.secondary">
                {labels.noOptions}
              </AppText>
            ) : (
              allGroups.map((group, groupIndex) => (
                <Fragment key={groupIndex}>
                  {groupIndex > 0 && <Divider />}
                  {Boolean(group.label) && (
                    <AppText
                      variant="caption"
                      color="text.secondary"
                      accessibilityRole="header"
                      style={{ paddingHorizontal: theme.spacing(1.5) }}
                    >
                      {group.label}
                    </AppText>
                  )}
                  {group.options.map(option => (
                    <OptionRow
                      key={option.value}
                      role="button"
                      label={option.label}
                      content={option.content}
                      disabled={option.disabled}
                      isSelected={option.value === value}
                      onPress={() => {
                        onChange(option.value);
                        close();
                      }}
                    />
                  ))}
                </Fragment>
              ))
            )}
          </DialogContent>
        </AppDialog>
      )}
    </>
  );
};

/**
 * A field that opens a sheet to pick one value from a list or from labelled groups.
 *
 * @example
 * <SelectInput label="Room" value={room} onChange={setRoom}
 *   options={[{ value: 'kitchen', label: 'Kitchen' }]} />
 */
export const SelectInput = forwardRef(SelectInputBase) as <TValue extends string | number = string>(
  props: SelectInputProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

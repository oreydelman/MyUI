import {
  type ComponentRef,
  type ForwardedRef,
  forwardRef,
  Fragment,
  type ReactElement,
  type ReactNode,
  type Ref,
  useRef,
  useState,
} from 'react';
import { ScrollView, TextInput, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppDialog, DialogContent } from '../dialogs/AppDialog';
import { AppText } from '../primitives/AppText';
import { Divider } from '../primitives/Divider';
import { useTheme } from '../theme/AppThemeProvider';
import { type Anchor, Dropdown } from './Dropdown';
import { type FieldProps, PickerField, type TextAppearance } from './field';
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
  /**
   * `sheet` (default) opens a bottom sheet on a phone and a dialog on a computer. `dropdown` opens
   * the list right under the field, over the page, for forms on a computer.
   */
  presentation?: 'sheet' | 'dropdown';
  /** `text` shows the value as plain text until pressed, for editing in place. */
  variant?: 'field' | 'text';
  /** With `variant="text"`, how the value looks, such as a title. */
  textAppearance?: TextAppearance;
  /** A box at the top of the list that narrows it as you type, for long lists. */
  searchable?: boolean;
  /** The search box's hint. Defaults to the label. */
  searchPlaceholder?: string;
  /** Title of the sheet. Defaults to `label`. */
  dialogTitle?: string;
  /** Runs when the sheet or dropdown closes. */
  onBlur?: () => void;
}

/** Where the field sits in the window, in window coordinates (which are physical, not mirrored). */
const DROPDOWN_MAX_HEIGHT = 320;
const DROPDOWN_MIN_WIDTH = 160;

const SelectInputBase = <TValue extends string | number>(
  {
    value,
    onChange,
    options,
    groups,
    placeholder,
    disabled,
    presentation = 'sheet',
    variant = 'field',
    textAppearance,
    searchable = false,
    searchPlaceholder,
    dialogTitle,
    onBlur,
    ...field
  }: SelectInputProps<TValue>,
  ref: ForwardedRef<ComponentRef<typeof View>>
) => {
  const theme = useTheme();
  const labels = useLabels();
  const fieldRef = useRef<ComponentRef<typeof View> | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [query, setQuery] = useState('');
  const everyGroup: SelectOptionGroup<TValue>[] = groups ?? [{ options: options ?? [] }];
  const selected = everyGroup.flatMap(group => group.options).find(item => item.value === value);
  const needle = query.trim().toLocaleLowerCase();
  const allGroups = needle
    ? everyGroup
        .map(group => ({
          ...group,
          options: group.options.filter(o => o.label.toLocaleLowerCase().includes(needle)),
        }))
        .filter(group => group.options.length > 0)
    : everyGroup;
  const isEmpty = allGroups.every(group => group.options.length === 0);

  const close = () => {
    setIsOpen(false);
    setQuery('');
    onBlur?.();
  };

  const setFieldRef = (node: ComponentRef<typeof View> | null) => {
    fieldRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  // The dropdown is placed from the field's position, so it is measured before it opens.
  const open = () => {
    const node = fieldRef.current;

    if (presentation !== 'dropdown' || !node) {
      setIsOpen(true);
      return;
    }

    node.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setIsOpen(true);
    });
  };

  const renderOptions = () =>
    isEmpty ? (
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
    );

  return (
    <>
      <PickerField
        ref={setFieldRef}
        {...field}
        valueText={selected?.label ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        isOpen={isOpen}
        onPress={open}
        icon="chevron-down"
        isText={variant === 'text'}
        textAppearance={textAppearance}
      />
      {isOpen && presentation === 'dropdown' && anchor && (
        <Dropdown
          anchor={anchor}
          close={close}
          // A text trigger is narrower than its choices.
          width={Math.max(anchor.width, DROPDOWN_MIN_WIDTH)}
          maxHeight={DROPDOWN_MAX_HEIGHT}
        >
          {searchable && (
            <TextInput
              value={query}
              onChangeText={setQuery}
              // The list was opened to search it, so typing starts at once.
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              placeholder={searchPlaceholder ?? field.label ?? labels.search}
              placeholderTextColor={theme.colors.text.disabled}
              accessibilityLabel={searchPlaceholder ?? field.label ?? labels.search}
              style={[
                theme.typography.body2,
                {
                  color: theme.colors.text.primary,
                  margin: theme.spacing(1),
                  marginBottom: 0,
                  paddingVertical: theme.spacing(0.75),
                  borderBottomWidth: 1,
                  borderBottomColor: theme.colors.divider,
                },
              ]}
            />
          )}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: theme.spacing(0.5), gap: theme.spacing(0.5) }}
          >
            {renderOptions()}
          </ScrollView>
        </Dropdown>
      )}
      {isOpen && presentation === 'sheet' && (
        <AppDialog isOpen closeDialog={close} title={dialogTitle ?? field.label ?? ''}>
          <DialogContent style={{ gap: theme.spacing(0.5) }}>{renderOptions()}</DialogContent>
        </AppDialog>
      )}
    </>
  );
};

/**
 * A field that opens a list to pick one value from options or from labelled groups: a sheet by
 * default, or a dropdown under the field with `presentation="dropdown"`.
 *
 * @example
 * <SelectInput label="Room" value={room} onChange={setRoom} presentation="dropdown"
 *   options={[{ value: 'kitchen', label: 'Kitchen' }]} />
 */
export const SelectInput = forwardRef(SelectInputBase) as <TValue extends string | number = string>(
  props: SelectInputProps<TValue> & { ref?: Ref<ComponentRef<typeof View>> }
) => ReactElement;

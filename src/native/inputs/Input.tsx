import {
  forwardRef,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputInstance,
  type TextInputProps as NativeTextInputProps,
  View,
} from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';
import {
  FieldMessage,
  type FieldProps,
  getFieldBoxStyle,
  getFieldMessage,
  SmallFieldLabel,
} from './field';

export interface InputProps extends NativeTextInputProps, FieldProps {
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

/**
 * The filled text field. `style` goes to the text input, `containerStyle` to the whole field.
 *
 * @example
 * <Input label="Title" value={title} onChangeText={setTitle} error={titleError} />
 */
// Annotated so the published types keep React Native's public ref type.
export const Input: ForwardRefExoticComponent<InputProps & RefAttributes<TextInputInstance>> =
  forwardRef<TextInputInstance, InputProps>(
    (
      {
        label,
        error,
        helperText,
        containerStyle,
        size = 'medium',
        fill,
        startAdornment,
        endAdornment,
        style,
        multiline = false,
        editable = true,
        onFocus,
        onBlur,
        accessibilityLabel,
        accessibilityHint,
        ...props
      },
      ref
    ) => {
      const theme = useTheme();
      const isSmall = size === 'small';
      const textVariant = theme.typography[isSmall ? 'body2' : 'body1'];
      const inputRef = useRef<TextInputInstance>(null);
      const [isFocused, setIsFocused] = useState(false);

      useImperativeHandle(ref, () => inputRef.current!, []);

      return (
        <View style={containerStyle}>
          {isSmall && <SmallFieldLabel label={label} hasError={Boolean(error)} />}
          {/* The whole box focuses the input, not only the line of text. */}
          <Pressable
            accessible={false}
            onPress={() => inputRef.current?.focus()}
            style={[
              getFieldBoxStyle(theme, {
                isActive: isFocused,
                hasError: Boolean(error),
                isDisabled: !editable,
                isSmall,
                fill,
              }),
              multiline && { paddingVertical: theme.spacing(1) },
            ]}
          >
            {startAdornment}
            <View style={styles.body}>
              {Boolean(label) && !isSmall && (
                <AppText
                  variant="caption"
                  color={error ? 'error' : isFocused ? 'primary' : 'text.secondary'}
                  numberOfLines={1}
                >
                  {label}
                </AppText>
              )}
              <TextInput
                ref={inputRef}
                placeholderTextColor={theme.colors.text.disabled}
                selectionColor={theme.colors.primary.main}
                keyboardAppearance={theme.mode}
                {...props}
                multiline={multiline}
                editable={editable}
                accessibilityLabel={accessibilityLabel ?? (label || props.placeholder)}
                accessibilityHint={accessibilityHint ?? getFieldMessage({ error, helperText })}
                onFocus={event => {
                  setIsFocused(true);
                  onFocus?.(event);
                }}
                onBlur={event => {
                  setIsFocused(false);
                  onBlur?.(event);
                }}
                style={[
                  styles.input,
                  theme.font('regular'),
                  {
                    fontSize: textVariant.fontSize,
                    color: theme.colors.text.primary,
                    minHeight: textVariant.lineHeight,
                    writingDirection: theme.direction,
                  },
                  multiline && styles.multiline,
                  style,
                ]}
              />
            </View>
            {endAdornment}
          </Pressable>
          <FieldMessage error={error} helperText={helperText} />
        </View>
      );
    }
  );

Input.displayName = 'Input';

const styles = StyleSheet.create({
  body: { flex: 1, minWidth: 0 },
  // The field box already shows focus (border and label colour); on web the browser's own
  // outline would draw a second box inside it.
  input: { padding: 0, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : {}) },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
});

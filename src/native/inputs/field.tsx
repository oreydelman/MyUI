import { type ComponentRef, forwardRef, type ReactNode, useState } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '../primitives/AppText';
import { Icon, type IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import type {
  FontWeightName,
  NativeTheme,
  ThemeColor,
  TypographyVariant,
} from '../theme/createNativeTheme';

/** The props every field shares: its caption, its message and its outer layout. */
export interface FieldProps {
  label?: string;
  /** `true` marks the field invalid; a string is also shown instead of `helperText`. */
  error?: boolean | string;
  helperText?: string;
  containerStyle?: StyleProp<ViewStyle>;
  /** `small` is a 38 point box with the label above it, for dense forms. Default `medium`. */
  size?: 'small' | 'medium';
  /**
   * The box's fill. `input` (default) is the tinted field fill; `paper` is the card surface, for
   * a form whose fields stand on the page with a border and a label above them.
   */
  fill?: 'input' | 'paper';
}

interface FieldState {
  isActive: boolean;
  hasError: boolean;
  isDisabled: boolean;
  isSmall?: boolean;
  fill?: 'input' | 'paper';
}

const SMALL_HEIGHT = 38;

/** The label of a small field, which sits above the box rather than inside it. */
export const SmallFieldLabel = ({ label, hasError }: { label?: string; hasError: boolean }) => {
  const theme = useTheme();

  return label ? (
    <AppText
      variant="caption"
      color={hasError ? 'error' : 'text.secondary'}
      numberOfLines={1}
      style={{ marginBottom: theme.spacing(0.5) }}
    >
      {label}
    </AppText>
  ) : null;
};

export const getFieldBoxStyle = (
  theme: NativeTheme,
  { isActive, hasError, isDisabled, isSmall, fill = 'input' }: FieldState
): ViewStyle => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing(1),
  minHeight: isSmall ? SMALL_HEIGHT : theme.sizes.inputHeight,
  paddingHorizontal: theme.spacing(isSmall ? 1.25 : 1.5),
  borderRadius: theme.radius.control,
  borderWidth: 1,
  borderColor: hasError
    ? theme.colors.error.main
    : isActive
      ? theme.colors.primary.main
      : theme.colors.divider,
  backgroundColor:
    fill === 'paper'
      ? theme.colors.background.paper
      : isActive
        ? theme.colors.surface.inputFocus
        : theme.colors.surface.input,
  opacity: isDisabled ? 0.6 : 1,
});

/** The message under a field: its error text, or else its helper text. */
export const getFieldMessage = ({ error, helperText }: Pick<FieldProps, 'error' | 'helperText'>) =>
  typeof error === 'string' && error ? error : helperText;

export const FieldMessage = (props: Pick<FieldProps, 'error' | 'helperText'>) => {
  const theme = useTheme();
  const message = getFieldMessage(props);

  if (!message) {
    return null;
  }

  return (
    <AppText
      variant="caption"
      color={props.error ? 'error' : 'text.secondary'}
      accessibilityLiveRegion={props.error ? 'polite' : 'none'}
      style={{ paddingHorizontal: theme.spacing(1.5), paddingTop: theme.spacing(0.5) }}
    >
      {message}
    </AppText>
  );
};

interface PickerFieldProps extends FieldProps {
  valueText: string;
  placeholder?: string;
  disabled?: boolean;
  /** Its sheet is showing, so it looks focused. */
  isOpen: boolean;
  onPress: () => void;
  startAdornment?: ReactNode;
  icon: IconSource;
  /** Shows only the value, as text, until pressed. */
  isText?: boolean;
  /** How that text looks; by default secondary body text. */
  textAppearance?: TextAppearance;
}

/** The look of a field shown as text (`variant="text"`), such as a title or a date in a line. */
export interface TextAppearance {
  variant?: TypographyVariant;
  weight?: FontWeightName;
  color?: ThemeColor;
}

/** A field that looks like a text input and opens a sheet when pressed. */
export const PickerField = forwardRef<ComponentRef<typeof View>, PickerFieldProps>(
  (
    {
      label,
      error,
      helperText,
      containerStyle,
      valueText,
      placeholder,
      disabled = false,
      isOpen,
      onPress,
      startAdornment,
      icon,
      size = 'medium',
      isText = false,
      textAppearance,
      fill,
    },
    ref
  ) => {
    const theme = useTheme();
    const isSmall = size === 'small';
    const [isHovered, setIsHovered] = useState(false);

    if (isText) {
      return (
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityLabel={label || placeholder || valueText}
          accessibilityValue={{ text: valueText || placeholder }}
          accessibilityState={{ disabled, expanded: isOpen }}
          disabled={disabled}
          onPress={onPress}
          onHoverIn={() => setIsHovered(true)}
          onHoverOut={() => setIsHovered(false)}
          style={containerStyle}
        >
          <AppText
            variant={textAppearance?.variant ?? (isSmall ? 'body2' : 'body1')}
            weight={textAppearance?.weight}
            color={
              error
                ? 'error'
                : valueText
                  ? (textAppearance?.color ?? 'text.secondary')
                  : 'text.disabled'
            }
            numberOfLines={1}
            style={isHovered || isOpen ? styles.underlined : undefined}
          >
            {valueText || placeholder || ' '}
          </AppText>
        </Pressable>
      );
    }

    return (
      <View style={containerStyle}>
        {isSmall && <SmallFieldLabel label={label} hasError={Boolean(error)} />}
        <Pressable
          ref={ref}
          accessibilityRole="button"
          accessibilityLabel={label || placeholder || valueText}
          accessibilityValue={{ text: valueText || placeholder }}
          accessibilityHint={getFieldMessage({ error, helperText })}
          accessibilityState={{ disabled, expanded: isOpen }}
          disabled={disabled}
          onPress={onPress}
          style={getFieldBoxStyle(theme, {
            isActive: isOpen,
            hasError: Boolean(error),
            isDisabled: disabled,
            isSmall,
            fill,
          })}
        >
          {startAdornment}
          <View style={styles.body}>
            {Boolean(label) && !isSmall && (
              <AppText
                variant="caption"
                color={error ? 'error' : isOpen ? 'primary' : 'text.secondary'}
                numberOfLines={1}
              >
                {label}
              </AppText>
            )}
            <AppText
              variant={isSmall ? 'body2' : 'body1'}
              color={valueText ? 'text.primary' : 'text.disabled'}
              numberOfLines={1}
            >
              {valueText || placeholder || ' '}
            </AppText>
          </View>
          <Icon icon={icon} color="text.secondary" />
        </Pressable>
        <FieldMessage error={error} helperText={helperText} />
      </View>
    );
  }
);

PickerField.displayName = 'PickerField';

const styles = StyleSheet.create({
  body: { flex: 1, minWidth: 0 },
  underlined: { textDecorationLine: 'underline' },
});

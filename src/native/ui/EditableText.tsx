import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';

import { useLabels } from '../../core/labels/MyUIProvider';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import type { FontWeightName, TypographyVariant } from '../theme/createNativeTheme';

export interface EditableTextProps {
  value: string;
  /** Called with the new text when editing ends (Enter or leaving the field). */
  onChange: (value: string) => void;
  /** Shown when the value is empty, both while reading and while editing. */
  placeholder?: string;
  variant?: TypographyVariant;
  weight?: FontWeightName;
  maxLength?: number;
  /** Accessible name of the edit action. Defaults to the "edit" label. */
  editLabel?: string;
  /** `false` leaves no room for the pencil: hovering underlines the text instead. */
  showPencil?: boolean;
}

/**
 * Text that turns into a field in place: tap it (click on a computer) to edit, in the same type so
 * nothing moves. A pencil shows on hover, and always on touch screens.
 *
 * @example
 * <EditableText value={title} onChange={setTitle} variant="h6" />
 */
export const EditableText = ({
  value,
  onChange,
  placeholder,
  variant = 'h6',
  weight = 'semibold',
  maxLength,
  editLabel,
  showPencil = true,
}: EditableTextProps) => {
  const theme = useTheme();
  const labels = useLabels();
  const [isEditing, setIsEditing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [draft, setDraft] = useState(value);
  // Escape ends editing too; blur then fires, and must not save what was thrown away.
  const isCancelled = useRef(false);
  const isWeb = Platform.OS === 'web';

  useEffect(() => {
    if (!isEditing) {
      setDraft(value);
    }
  }, [value, isEditing]);

  const finish = () => {
    if (!isCancelled.current && draft !== value) {
      onChange(draft);
    }

    isCancelled.current = false;
    setIsEditing(false);
  };

  const type = theme.typography[variant];

  if (isEditing) {
    return (
      // The hidden copy of the text sizes the field, so it stays exactly where the text was instead
      // of stretching across the row (where text in the other direction would jump to the far end).
      <View style={{ flexShrink: 1, minWidth: 48 }}>
        <AppText
          variant={variant}
          weight={weight}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          aria-hidden
          numberOfLines={1}
          // Room for the cursor after the last letter.
          style={{ opacity: 0, paddingEnd: theme.spacing(1) }}
        >
          {draft || placeholder || ' '}
        </AppText>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.text.disabled}
          maxLength={maxLength}
          // The user just asked to edit this text: the field takes focus where the text was.
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          selectTextOnFocus
          onBlur={finish}
          onSubmitEditing={finish}
          onKeyPress={event => {
            if (event.nativeEvent.key === 'Escape') {
              isCancelled.current = true;
              setDraft(value);
              setIsEditing(false);
            }
          }}
          accessibilityLabel={editLabel ?? labels.edit}
          style={[
            type,
            theme.font(weight),
            {
              position: 'absolute',
              top: 0,
              bottom: 0,
              start: 0,
              end: 0,
              width: '100%',
              textAlign: 'center',
              padding: 0,
              margin: 0,
              color: theme.colors.text.primary,
              // Only a line under the text marks the field: no box, so the layout does not jump.
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.primary.main,
              ...(isWeb ? ({ outlineStyle: 'none' } as object) : null),
            },
          ]}
        />
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => setIsEditing(true)}
      onHoverIn={() => setIsHovered(true)}
      onHoverOut={() => setIsHovered(false)}
      accessibilityRole="button"
      accessibilityLabel={`${editLabel ?? labels.edit}: ${value || placeholder || ''}`}
      style={{ flexShrink: 1 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing(0.75) }}>
        <AppText
          variant={variant}
          weight={weight}
          color={value ? 'text.primary' : 'text.disabled'}
          style={{
            flexShrink: 1,
            textDecorationLine: !showPencil && isHovered ? 'underline' : 'none',
          }}
        >
          {value || placeholder}
        </AppText>
        {/* Touch screens have no hover, so the pencil stays visible there. */}
        {showPencil && (
          <View style={{ opacity: !isWeb || isHovered ? 1 : 0 }}>
            <Icon icon="pencil" size={16} color="text.secondary" />
          </View>
        )}
      </View>
    </Pressable>
  );
};

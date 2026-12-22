import { type ComponentRef, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { type FlagCode, flagImages } from '../../core/flags/flagImages';
import { Row } from '../layout';
import { AppText } from '../primitives/AppText';
import { Icon } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { type Anchor, Dropdown } from './Dropdown';
import { getFieldBoxStyle } from './field';
import { OptionRow } from './OptionRow';

export interface LanguageOption<TCode extends string = string> {
  code: TCode;
  /** The language's name in that language. */
  label: string;
  flag: FlagCode;
}

export interface LanguageSelectProps<TCode extends string = string> {
  /** Accessible name, e.g. "Language". */
  label: string;
  value: TCode;
  languages: readonly LanguageOption<TCode>[];
  onChange: (code: TCode) => void;
}

const WIDTH = 160;
const MAX_MENU_HEIGHT = 320;

const LanguageName = ({ language }: { language: LanguageOption }) => (
  <Row spacing={1.5} alignItems="center">
    <Image source={{ uri: flagImages[language.flag] }} style={{ width: 20, height: 15 }} />
    <AppText variant="body2">{language.label}</AppText>
  </Row>
);

/**
 * The language menu of a settings screen: flag and name. Put it in a `SettingsRow`.
 *
 * @example
 * <SettingsRow label="Language">
 *   <LanguageSelect label="Language" value={lang} onChange={setLang}
 *     languages={[{ code: 'en', label: 'English', flag: 'GB' }]} />
 * </SettingsRow>
 */
export const LanguageSelect = <TCode extends string>({
  label,
  value,
  languages,
  onChange,
}: LanguageSelectProps<TCode>) => {
  const theme = useTheme();
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const selected = languages.find(language => language.code === value);

  // The menu is placed from the field's position, so it is measured before it opens.
  const openMenu = () => {
    triggerRef.current?.measureInWindow((x, y, width, height) =>
      setAnchor({ x, y, width, height })
    );
  };

  const closeMenu = () => setAnchor(null);

  const chooseLanguage = (code: TCode) => {
    closeMenu();
    onChange(code);
  };

  return (
    <>
      <Pressable
        ref={triggerRef}
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: selected?.label }}
        accessibilityState={{ expanded: anchor !== null }}
        onPress={openMenu}
        style={[
          getFieldBoxStyle(theme, {
            isActive: anchor !== null,
            hasError: false,
            isDisabled: false,
            isSmall: true,
          }),
          { width: WIDTH, flexShrink: 0, justifyContent: 'space-between' },
        ]}
      >
        {selected ? <LanguageName language={selected} /> : <View />}
        <Icon icon="caret-down" size={12} color="action.active" />
      </Pressable>
      {anchor && (
        <Dropdown
          anchor={anchor}
          close={closeMenu}
          width={anchor.width}
          maxHeight={MAX_MENU_HEIGHT}
        >
          <ScrollView
            contentContainerStyle={{ padding: theme.spacing(0.5), gap: theme.spacing(0.5) }}
          >
            {languages.map(language => (
              <OptionRow
                key={language.code}
                role="button"
                label={language.label}
                content={<LanguageName language={language} />}
                isSelected={language.code === value}
                onPress={() => chooseLanguage(language.code)}
              />
            ))}
          </ScrollView>
        </Dropdown>
      )}
    </>
  );
};

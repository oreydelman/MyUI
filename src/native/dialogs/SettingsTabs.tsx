import { Pressable, ScrollView } from 'react-native';

import { AppText } from '../primitives/AppText';
import { useTheme } from '../theme/AppThemeProvider';

interface SettingsTabsProps<TId extends string> {
  sections: { id: TId; label: string }[];
  activeId: TId | undefined;
  selectSection: (id: TId) => void;
}

/** More tabs than this scroll sideways instead of sharing a phone's width. */
const MAX_FIXED_TABS = 3;

/** The sections of `SettingsDialog` on a phone, as underlined tabs. */
export const SettingsTabs = <TId extends string>({
  sections,
  activeId,
  selectSection,
}: SettingsTabsProps<TId>) => {
  const theme = useTheme();
  const isScrollable = sections.length > MAX_FIXED_TABS;

  return (
    <ScrollView
      horizontal
      scrollEnabled={isScrollable}
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={{ flexGrow: 0, flexShrink: 0 }}
      contentContainerStyle={{
        minWidth: '100%',
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.divider,
      }}
    >
      {sections.map(section => {
        const isActive = section.id === activeId;

        return (
          <Pressable
            key={section.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => selectSection(section.id)}
            style={{
              // Equal shares of the width, whatever each label's length.
              ...(isScrollable ? {} : { flexGrow: 1, flexBasis: 0 }),
              minHeight: 48,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: theme.spacing(isScrollable ? 2 : 1),
              borderBottomWidth: 2,
              borderBottomColor: isActive ? theme.colors.primary.main : 'transparent',
            }}
          >
            <AppText
              variant="body2"
              weight="semibold"
              align="center"
              color={isActive ? 'primary' : 'text.secondary'}
            >
              {section.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

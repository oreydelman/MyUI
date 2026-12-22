import { type ReactNode, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';

import { useIsSmallScreen } from '../hooks/breakpoints';
import type { IconSource } from '../primitives/Icon';
import { useTheme } from '../theme/AppThemeProvider';
import { AppDialog, type BaseDialogProps } from './AppDialog';
import { SettingsSectionButton } from './SettingsSectionButton';
import { SettingsTabs } from './SettingsTabs';

export interface SettingsSection<TId extends string = string> {
  id: TId;
  label: string;
  icon: IconSource;
  /** Usually `SettingsGroup`s. Mounted only while its section is chosen. */
  content: ReactNode;
}

export interface SettingsDialogProps<TId extends string = string> extends BaseDialogProps {
  title: string;
  sections: SettingsSection<TId>[];
  /** The section shown first. Defaults to the first one. */
  initialSection?: NoInfer<TId>;
}

const SIDEBAR_WIDTH = 220;
const MAX_HEIGHT = 680;
const WINDOW_MARGIN = 32;
const SHEET_SHARE = 0.78;

/**
 * An app's settings: the sections at the side and the chosen one beside them. On phones it is a
 * bottom sheet with the sections as tabs. Render it only while open.
 *
 * @example
 * {isOpen && (
 *   <SettingsDialog isOpen closeDialog={close} title="Settings" sections={[
 *     { id: 'general', label: 'General', icon: settingsIcons.general, content: <GeneralSettings /> },
 *   ]} />
 * )}
 */
export const SettingsDialog = <TId extends string>({
  isOpen,
  closeDialog,
  title,
  sections,
  initialSection,
}: SettingsDialogProps<TId>) => {
  const theme = useTheme();
  const window = useWindowDimensions();
  const isSmallScreen = useIsSmallScreen();
  const [activeId, setActiveId] = useState<TId | undefined>(initialSection);
  const active = sections.find(section => section.id === activeId) ?? sections[0];
  // A fixed height keeps the dialog still while moving between sections of different lengths.
  const height = Math.min(MAX_HEIGHT, window.height - WINDOW_MARGIN);
  const inset = { horizontal: theme.spacing(2.5), vertical: theme.spacing(1.75) };
  // The key starts each section scrolled to its top.
  const panel = (
    <ScrollView
      key={active?.id}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1 }}
      contentContainerStyle={{
        paddingHorizontal: isSmallScreen ? 0 : theme.spacing(3),
        paddingVertical: theme.spacing(2.5),
      }}
    >
      {active?.content}
    </ScrollView>
  );

  if (isSmallScreen) {
    return (
      <AppDialog isOpen={isOpen} closeDialog={closeDialog} title={title}>
        <View style={{ height: window.height * SHEET_SHARE, flexShrink: 1 }}>
          <SettingsTabs sections={sections} activeId={active?.id} selectSection={setActiveId} />
          {panel}
        </View>
      </AppDialog>
    );
  }

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={title}
      maxWidth="md"
      style={{
        height,
        maxHeight: height,
        overflow: 'hidden',
        paddingHorizontal: inset.horizontal,
        paddingTop: inset.vertical,
        paddingBottom: 0,
      }}
    >
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          // Out to the dialog's edges, past the padding its title needs.
          marginHorizontal: -inset.horizontal,
          marginTop: inset.vertical,
          borderTopWidth: 1,
          borderTopColor: theme.colors.divider,
        }}
      >
        <ScrollView
          style={{
            width: SIDEBAR_WIDTH,
            flexGrow: 0,
            flexShrink: 0,
            backgroundColor: theme.colors.background.default,
            borderEndWidth: 1,
            borderEndColor: theme.colors.divider,
          }}
          contentContainerStyle={{ padding: theme.spacing(1.5), gap: theme.spacing(0.5) }}
        >
          {sections.map(section => (
            <SettingsSectionButton
              key={section.id}
              icon={section.icon}
              label={section.label}
              isActive={section.id === active?.id}
              selectSection={() => setActiveId(section.id)}
            />
          ))}
        </ScrollView>
        {panel}
      </View>
    </AppDialog>
  );
};

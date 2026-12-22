import type { SvgIconComponent } from '@mui/icons-material';
import DialogContent from '@mui/material/DialogContent';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import { type ReactNode, useState } from 'react';

import { useIsSmallScreen } from '../hooks/breakpoints';
import { Column } from '../layout/Column';
import { Row } from '../layout/Row';
import { ScrollableColumn } from '../layout/ScrollableColumn';
import { AppDialog, type BaseDialogProps } from './AppDialog';
import {
  getSettingsDialogStyle,
  getSettingsPanelStyle,
  getSettingsSidebarStyle,
} from './settingsDialogStyles';
import { SettingsSectionButton } from './SettingsSectionButton';

export interface SettingsSection<TId extends string = string> {
  id: TId;
  label: string;
  icon: SvgIconComponent;
  /** Usually `SettingsGroup`s. Mounted only while its section is chosen. */
  content: ReactNode;
}

export interface SettingsDialogProps<TId extends string = string> extends BaseDialogProps {
  title: string;
  sections: SettingsSection<TId>[];
  /** The section shown first. Defaults to the first one. */
  initialSection?: NoInfer<TId>;
}

/** More tabs than this scroll sideways instead of sharing a phone's width. */
const MAX_FIXED_TABS = 3;

/**
 * An app's settings: the sections at the side and the chosen one beside them. On phones it is a
 * bottom sheet with the sections as tabs. Render it only while open.
 *
 * @example
 * {isOpen && (
 *   <SettingsDialog isOpen closeDialog={close} title="Settings" sections={[
 *     { id: 'general', label: 'General', icon: TuneIcon, content: <GeneralSettings /> },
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
  const isSmallScreen = useIsSmallScreen();
  const [activeId, setActiveId] = useState<TId | undefined>(initialSection);
  const active = sections.find(section => section.id === activeId) ?? sections[0];
  // The key starts each section scrolled to its top.
  const panel = (
    <ScrollableColumn key={active?.id} sx={getSettingsPanelStyle(isSmallScreen)}>
      {active?.content}
    </ScrollableColumn>
  );

  return (
    <AppDialog
      isOpen={isOpen}
      closeDialog={closeDialog}
      title={title}
      maxWidth="md"
      sx={getSettingsDialogStyle()}
    >
      {!isSmallScreen && <Divider />}
      <DialogContent sx={{ p: 0, display: 'flex', minHeight: 0 }}>
        {isSmallScreen ? (
          <Column sx={{ width: '100%', height: '78dvh' }}>
            <Tabs
              value={active?.id ?? false}
              onChange={(_, id: TId) => setActiveId(id)}
              variant={sections.length > MAX_FIXED_TABS ? 'scrollable' : 'fullWidth'}
              scrollButtons={false}
              sx={{ borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}
            >
              {sections.map(section => (
                <Tab key={section.id} value={section.id} label={section.label} />
              ))}
            </Tabs>
            {panel}
          </Column>
        ) : (
          <Row alignItems="stretch" sx={{ width: '100%', minHeight: 0 }}>
            <ScrollableColumn
              component="nav"
              aria-label={title}
              spacing={0.5}
              sx={getSettingsSidebarStyle()}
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
            </ScrollableColumn>
            {panel}
          </Row>
        )}
      </DialogContent>
    </AppDialog>
  );
};

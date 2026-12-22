import { createMaterialIcon } from '../primitives/createMaterialIcon';

/**
 * Lyra's icons for the usual `SettingsDialog` sections, so they look the same in every app. On the
 * web, import `Tune`, `HomeWorkOutlined` and `HubOutlined` from MUI.
 *
 * @example
 * { id: 'general', label: 'General', icon: settingsIcons.general, content: <GeneralSettings /> }
 */
export const settingsIcons = {
  general: createMaterialIcon('tune'),
  home: createMaterialIcon('home-work'),
  apps: createMaterialIcon('hub'),
};

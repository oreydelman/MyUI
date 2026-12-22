import { fireEvent, screen } from '@testing-library/react-native';

import { SettingsDialog } from '../../src/native/dialogs';
import { AppText } from '../../src/native/primitives';
import { renderNative, setViewport } from './utils';

const sections = [
  {
    id: 'general',
    label: 'General',
    icon: 'options-outline' as const,
    content: <AppText>general content</AppText>,
  },
  {
    id: 'apps',
    label: 'Apps',
    icon: 'git-network-outline' as const,
    content: <AppText>apps content</AppText>,
  },
];

describe('SettingsDialog', () => {
  it.each([
    [1280, 'button' as const],
    [390, 'tab' as const],
  ])('switches sections (%ipx, %s)', async (width, role) => {
    setViewport(width);
    await renderNative(
      <SettingsDialog isOpen closeDialog={() => {}} title="Settings" sections={sections} />
    );
    expect(screen.getByText('general content')).toBeTruthy();

    await fireEvent.press(screen.getByRole(role, { name: 'Apps' }));

    expect(screen.getByText('apps content')).toBeTruthy();
    expect(screen.queryByText('general content')).toBeNull();
  });
});

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { type ReactNode, useState } from 'react';
import { AccessibilityInfo, Animated, ScrollView, StyleSheet, type ViewStyle } from 'react-native';

import { AppText, IconButton } from '../../src/native/primitives';
import {
  AppShell,
  type AppShellProps,
  BottomNav,
  BrandLogo,
  type NavItem,
  type NavSection,
  PageHeaderProvider,
  Sidebar,
  SidebarFooterButton,
  ThemeToggleButton,
  useBackAction,
  useDrawer,
  useNavBarActions,
  useNavBarCenter,
  usePageHeader,
  usePrimaryAction,
  useSidebar,
} from '../../src/native/shell';
import { AppThemeProvider } from '../../src/native/theme';
import { renderNative, setViewport } from './utils';

const item = (title: string, route = `/${title.toLowerCase()}`): NavItem => ({
  title,
  route,
  icon: 'ellipse-outline',
  activeIcon: 'ellipse',
});

const home = item('Home', '/');
const alpha = item('Alpha');
const beta = item('Beta');
const gamma = item('Gamma');
const delta = item('Delta');
const extra = { ...item('Extra'), badge: 120 };
const settings = item('Settings');

const navigation: AppShellProps['navigation'] = {
  sidebar: [
    { id: 'main', items: [home, alpha, beta, gamma, delta, extra] },
    { id: 'end', pinned: true, items: [settings] },
  ],
  drawer: [
    { id: 'end', pinned: true, items: [settings] },
    { id: 'more', title: 'Rest', items: [extra] },
  ],
  bottom: [alpha, beta, home, gamma, delta],
};

type HarnessProps = Partial<AppShellProps> & { initial?: string };

const Harness = ({ initial = '/', onNavigate, children, ...props }: HarnessProps) => {
  const [pathname, setPathname] = useState(initial);

  return (
    <AppShell
      navigation={navigation}
      {...props}
      pathname={pathname}
      onNavigate={route => {
        onNavigate?.(route);
        setPathname(route);
      }}
    >
      {children ?? <AppText>screen at {pathname}</AppText>}
    </AppShell>
  );
};

const layout = (x: number, y: number, width = 0, height = 0) => ({
  nativeEvent: { layout: { x, y, width, height } },
});

const flatten = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle;

const translate = (testID: string, axis: 'translateX' | 'translateY') => {
  const transforms = flatten(testID).transform as unknown as Record<string, number>[];

  return transforms.find(transform => axis in transform)?.[axis];
};

const press = (role: 'button' | 'link' | 'tab', name: string) =>
  fireEvent.press(screen.getByRole(role, { name }));

let isReduceMotion = false;
let spring: jest.SpyInstance;

beforeEach(() => {
  setViewport(390);
  isReduceMotion = false;
  jest
    .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
    .mockImplementation(() => Promise.resolve(isReduceMotion));
  jest.spyOn(Animated, 'timing').mockImplementation(finishAtOnce);
  spring = jest.spyOn(Animated, 'spring').mockImplementation(finishAtOnce);
});

afterEach(() => jest.restoreAllMocks());

// Animations land at once, so nothing updates after a test stops watching.
const finishAtOnce = (value: unknown, config: { toValue: unknown }) => ({
  start: (done?: (result: { finished: boolean }) => void) => {
    (value as Animated.Value).setValue(config.toValue as number);
    done?.({ finished: true });
  },
  stop: () => {},
  reset: () => {},
});

describe('AppShell layouts', () => {
  it('shows the header, screen and bottom bar on phones', async () => {
    await renderNative(<Harness />);

    expect(screen.getByRole('button', { name: 'Open menu' })).toBeOnTheScreen();
    expect(screen.getByTestId('bottom-nav')).toBeOnTheScreen();
    expect(screen.getByText('screen at /')).toBeOnTheScreen();
    expect(screen.queryByTestId('sidebar')).toBeNull();
    expect(screen.queryByTestId('drawer')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Collapse sidebar' })).toBeNull();
  });

  it('shows a collapsible side panel from 900 points', async () => {
    setViewport(900);
    const Footer = () => <AppText>{useSidebar().expanded ? 'wide footer' : 'icon footer'}</AppText>;
    await renderNative(
      <Harness
        sidebar={{
          brand: { logo: <AppText>logo</AppText>, collapsedLogo: <AppText>mark</AppText> },
          headerContent: <AppText>switcher</AppText>,
          footer: <Footer />,
        }}
      />
    );

    expect(screen.getByTestId('sidebar')).toBeOnTheScreen();
    expect(screen.queryByTestId('bottom-nav')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
    expect(screen.getByText('logo')).toBeOnTheScreen();
    expect(screen.getByText('switcher')).toBeOnTheScreen();
    expect(screen.getByText('wide footer')).toBeOnTheScreen();
    expect(screen.getByText('Alpha')).toBeOnTheScreen();
    expect(screen.getByText('99+')).toBeOnTheScreen();
    expect(flatten('sidebar').width).toBe(255);

    await press('button', 'Collapse sidebar');

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeOnTheScreen();
    expect(screen.queryByText('Alpha')).toBeNull();
    expect(screen.getByRole('link', { name: 'Alpha' })).toBeOnTheScreen();
    expect(screen.getByText('mark')).toBeOnTheScreen();
    expect(screen.getByText('icon footer')).toBeOnTheScreen();
    await waitFor(() => expect(flatten('sidebar').width).toBe(64));
  });

  it('keeps the screen mounted when the layout changes', async () => {
    let mounts = 0;
    const Screen = () => {
      useState(() => (mounts += 1));

      return <AppText>stable</AppText>;
    };
    await renderNative(
      <Harness>
        <Screen />
      </Harness>
    );

    await act(async () => setViewport(1200));

    expect(screen.getByTestId('sidebar')).toBeOnTheScreen();
    expect(mounts).toBe(1);
  });
});

describe('navigation and active state', () => {
  it('navigates from the bottom bar and marks the active tab', async () => {
    const onNavigate = jest.fn();
    await renderNative(<Harness onNavigate={onNavigate} />);

    expect(screen.getByRole('tab', { name: 'Home' })).toBeSelected();
    expect(screen.getAllByTestId('icon-ellipse', { includeHiddenElements: true })).toHaveLength(1);

    await press('tab', 'Alpha');

    expect(onNavigate).toHaveBeenCalledWith('/alpha');
    expect(screen.getByRole('tab', { name: 'Alpha' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Home' })).not.toBeSelected();
  });

  it('highlights nested paths, and never lights a root item for another section', async () => {
    const nested = await renderNative(<Harness initial="/beta/42" />);
    expect(screen.getByRole('tab', { name: 'Beta' })).toBeSelected();
    await nested.unmount();

    await renderNative(<Harness initial="/settings" />);
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab).not.toBeSelected();
    }
  });

  it('navigates from the side panel, pinned items last', async () => {
    setViewport(1200);
    const onNavigate = jest.fn();
    await renderNative(<Harness onNavigate={onNavigate} />);

    const links = screen.getAllByRole('link');
    expect(links[links.length - 1]).toHaveAccessibleName('Settings');
    expect(flatten('nav-section-end').marginTop).toBe('auto');

    await press('link', 'Settings');

    expect(onNavigate).toHaveBeenCalledWith('/settings');
    expect(screen.getByRole('link', { name: 'Settings' })).toBeSelected();
    expect(screen.getByRole('link', { name: 'Home' })).not.toBeSelected();
  });
});

describe('sliding highlight', () => {
  const measureBar = async (itemWidth: number, xs: number[], anchor: number) => {
    const routes = navigation.bottom.map(entry => entry.route);

    for (const [index, route] of routes.entries()) {
      await fireEvent(
        screen.getByTestId(`bottom-nav-item-${route}`),
        'layout',
        layout(xs[index], 0, itemWidth, 60)
      );
    }

    await fireEvent(screen.getByTestId('bottom-nav-indicator'), 'layout', layout(anchor, 7));
  };

  it('places the pill without animation, then springs to the next tab', async () => {
    await renderNative(<Harness />);
    await measureBar(78, [0, 78, 156, 234, 312], 0);

    expect(flatten('bottom-nav-indicator')).toMatchObject({ width: 62, opacity: 1 });
    expect(translate('bottom-nav-indicator', 'translateX')).toBe(164);
    expect(spring).not.toHaveBeenCalled();

    await press('tab', 'Delta');

    expect(spring).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ toValue: 320, stiffness: 460, damping: 34, mass: 0.9 })
    );
  });

  it('moves by the distance from its start anchor in right-to-left', async () => {
    await render(
      <AppThemeProvider direction="rtl">
        <Harness />
      </AppThemeProvider>
    );
    // Mirrored: the first item is rightmost, and the pill anchors at the right edge (390 - 62).
    await measureBar(78, [312, 234, 156, 78, 0], 328);

    expect(translate('bottom-nav-indicator', 'translateX')).toBe(156 + 8 - 328);
  });

  it('jumps when the user reduces motion', async () => {
    isReduceMotion = true;
    await renderNative(<Harness />);
    await measureBar(78, [0, 78, 156, 234, 312], 0);
    await press('tab', 'Delta');

    expect(spring).not.toHaveBeenCalled();
    await waitFor(() => expect(translate('bottom-nav-indicator', 'translateX')).toBe(320));
  });

  it('hides the pill when no tab is active', async () => {
    await renderNative(<Harness initial="/settings" />);

    expect(flatten('bottom-nav-indicator').opacity).toBe(0);
  });

  it('offsets the side panel highlight by the rows and section above', async () => {
    setViewport(1200);
    await renderNative(<Harness initial="/beta" />);

    // Third row of 44, below the list padding and inside its 2 point gap.
    expect(translate('nav-highlight', 'translateY')).toBe(8 + 2 * 44 + 2);

    await fireEvent(screen.getByTestId('nav-list'), 'layout', layout(0, 0, 255, 700));
    await press('link', 'Settings');

    expect(spring).toHaveBeenCalledWith(
      expect.anything(),
      // The pinned row hangs 8 points above the bottom of the list.
      expect.objectContaining({ toValue: 700 - 8 - 44 + 2 })
    );
  });

  it('can paint the active row without a sliding highlight', async () => {
    setViewport(1200);
    await renderNative(<Harness sidebar={{ highlight: 'simple' }} />);

    expect(screen.queryByTestId('nav-highlight')).toBeNull();
  });
});

describe('side panel sections', () => {
  const sections: NavSection[] = [
    { id: 'static', title: 'Static', items: [alpha] },
    { id: 'group', title: 'Group', icon: 'folder', items: [beta] },
  ];

  it('keeps static headers and collapsible groups that open for the active item', async () => {
    setViewport(1200);
    const ui = (pathname: string) => (
      <Sidebar sections={sections} pathname={pathname} onNavigate={() => {}} />
    );
    const view = await renderNative(ui('/alpha'));

    expect(screen.getByText('Static')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Static' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Beta' })).toBeNull();

    await press('button', 'Group');
    expect(screen.getByRole('link', { name: 'Beta' })).toBeOnTheScreen();
    await press('button', 'Group');
    expect(screen.queryByRole('link', { name: 'Beta' })).toBeNull();

    await view.rerender(ui('/beta'));
    expect(screen.getByRole('link', { name: 'Beta' })).toBeSelected();
  });

  it('opens and closes a titled section without an icon', async () => {
    setViewport(1200);
    const titleOnly: NavSection[] = [
      { id: 'static', title: 'Static', items: [alpha] },
      { id: 'more', title: 'More', collapsible: true, items: [beta] },
    ];
    const ui = (pathname: string) => (
      <Sidebar sections={titleOnly} pathname={pathname} onNavigate={() => {}} />
    );
    const view = await renderNative(ui('/alpha'));

    expect(screen.queryByRole('link', { name: 'Beta' })).toBeNull();
    await press('button', 'More');
    expect(screen.getByRole('link', { name: 'Beta' })).toBeOnTheScreen();
    await press('button', 'More');
    expect(screen.queryByRole('link', { name: 'Beta' })).toBeNull();

    await view.rerender(ui('/beta'));
    // 8 padding + 28 title + 44 row + 36 title toggle + 2 gap
    expect(translate('nav-highlight', 'translateY')).toBe(118);
  });
});

describe('side panel scrolling and footer', () => {
  it('scrolls an open group into view once', async () => {
    setViewport(1200);
    const scrollTo = jest.spyOn(ScrollView.prototype, 'scrollTo').mockImplementation(() => {});
    const sections = [{ id: 'group', title: 'Group', icon: 'folder' as const, items: [beta] }];
    await renderNative(<Sidebar sections={sections} pathname="/beta" onNavigate={() => {}} />);

    await fireEvent(screen.getByTestId('nav-section-group'), 'layout', layout(0, 400, 255, 88));
    expect(scrollTo).not.toHaveBeenCalled();

    await fireEvent(screen.getByTestId('sidebar-scroll'), 'layout', layout(0, 0, 255, 300));
    expect(scrollTo).toHaveBeenCalledWith({ y: 188, animated: true });

    await fireEvent(screen.getByTestId('nav-section-group'), 'layout', layout(0, 400, 64, 88));
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('SidebarFooterButton keeps its name when only the icon shows', async () => {
    setViewport(1200);
    const onPress = jest.fn();
    const footer = (
      <SidebarFooterButton icon="chatbox-outline" label="Feedback" onPress={onPress} />
    );
    await renderNative(<Harness sidebar={{ footer }} />);
    expect(screen.getByText('Feedback')).toBeOnTheScreen();

    await press('button', 'Collapse sidebar');
    expect(screen.queryByText('Feedback')).toBeNull();
    await press('button', 'Feedback');
    expect(onPress).toHaveBeenCalled();
  });
});

describe('drawer', () => {
  it('opens from the header, navigates and closes', async () => {
    const onNavigate = jest.fn();
    await renderNative(<Harness onNavigate={onNavigate} />);

    await press('button', 'Open menu');

    expect(screen.getByTestId('drawer')).toBeOnTheScreen();
    expect(flatten('drawer').width).toBe(246);
    expect(screen.queryByRole('link', { name: 'Alpha' })).toBeNull();
    const links = screen.getAllByRole('link');
    expect(links[links.length - 1]).toHaveAccessibleName('Settings');

    await press('link', 'Settings');

    expect(onNavigate).toHaveBeenCalledWith('/settings');
    await waitFor(() => expect(screen.queryByTestId('drawer')).toBeNull());
  });

  it('closes from the close button, the backdrop and Android back', async () => {
    await renderNative(<Harness />);
    const closers = [
      () => press('button', 'Close menu'),
      () => fireEvent.press(screen.getByTestId('drawer-backdrop', { includeHiddenElements: true })),
      () => fireEvent(screen.getByTestId('drawer-modal'), 'requestClose'),
    ];

    for (const close of closers) {
      await press('button', 'Open menu');
      expect(screen.getByTestId('drawer')).toBeOnTheScreen();
      await close();
      await waitFor(() => expect(screen.queryByTestId('drawer')).toBeNull());
    }
  });

  it('shows the close button on phones only', async () => {
    setViewport(720);
    await renderNative(<Harness />);
    await press('button', 'Open menu');

    expect(screen.getByTestId('drawer')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Close menu' })).toBeNull();
  });

  it('opens from a screen with useDrawer and is dismissed by the wide layout', async () => {
    const Screen = () => {
      const { openDrawer, isAvailable } = useDrawer();

      return (
        <IconButton
          icon="menu"
          label={isAvailable ? 'sections' : 'unavailable'}
          onPress={openDrawer}
        />
      );
    };
    await renderNative(
      <Harness>
        <Screen />
      </Harness>
    );

    await press('button', 'sections');
    expect(screen.getByTestId('drawer')).toBeOnTheScreen();

    await act(async () => setViewport(1200));
    expect(screen.queryByTestId('drawer')).toBeNull();
    expect(screen.getByRole('button', { name: 'unavailable' })).toBeOnTheScreen();

    await act(async () => setViewport(390));
    expect(screen.queryByTestId('drawer')).toBeNull();
  });

  it('has no menu button without drawer sections', async () => {
    await renderNative(<Harness navigation={{ ...navigation, drawer: [] }} />);

    expect(screen.queryByRole('button', { name: 'Open menu' })).toBeNull();
  });

  it('remembers collapsed sections', async () => {
    const storage = { getItem: jest.fn(() => null), setItem: jest.fn() };
    await renderNative(<Harness sidebar={{ storage, storageKey: 'nav' }} />);
    await press('button', 'Open menu');
    await press('button', 'Rest');

    expect(screen.queryByRole('link', { name: 'Extra, 120' })).toBeNull();
    expect(storage.setItem).toHaveBeenCalledWith('nav', '["more"]');

    await press('button', 'Close menu');
    await waitFor(() => expect(screen.queryByTestId('drawer')).toBeNull());
    await press('button', 'Open menu');

    expect(screen.queryByRole('link', { name: 'Extra, 120' })).toBeNull();
  });
});

describe('create button', () => {
  const Creating = ({ onCreate }: { onCreate: () => void }) => {
    usePrimaryAction(onCreate);

    return null;
  };

  it('leaves no empty slot in an odd bar without a create action', async () => {
    await renderNative(<Harness />);

    expect(screen.queryByTestId('bottom-nav-center')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create' })).toBeNull();
  });

  it('runs the action the screen registered', async () => {
    const onCreate = jest.fn();
    await renderNative(
      <Harness createLabel="New">
        <Creating onCreate={() => onCreate()} />
      </Harness>
    );

    await press('button', 'New');

    expect(onCreate).toHaveBeenCalled();
  });

  it('can be switched off', async () => {
    await renderNative(
      <Harness showCreateButton={false}>
        <Creating onCreate={() => {}} />
      </Harness>
    );

    expect(screen.queryByRole('button', { name: 'Create' })).toBeNull();
    expect(screen.queryByTestId('bottom-nav-center')).toBeNull();
  });

  it('gives an even bar back to the tabs once the create action is gone', async () => {
    const ui = (hasAction: boolean) => (
      <PageHeaderProvider>
        {hasAction && <Creating onCreate={() => {}} />}
        <BottomNav
          items={[alpha, beta]}
          pathname="/alpha"
          onNavigate={() => {}}
          createButtonProps={{ testID: 'create' }}
        />
      </PageHeaderProvider>
    );
    const view = await renderNative(ui(true));

    expect(screen.getByTestId('bottom-nav-center')).toBeOnTheScreen();
    expect(screen.getByTestId('create')).toBeOnTheScreen();

    await view.rerender(ui(false));

    await waitFor(() => expect(screen.queryByTestId('bottom-nav-center')).toBeNull());
  });
});

describe('header', () => {
  let renders = 0;

  const Filled = ({ children }: { children?: ReactNode }) => {
    renders += 1;
    usePageHeader('Bills');
    useNavBarActions(<AppText>actions</AppText>);
    useNavBarCenter(<AppText>center</AppText>);
    usePrimaryAction(() => {});
    useBackAction(() => {});
    useDrawer();

    return <>{children}</>;
  };

  it('takes inline values without looping', async () => {
    renders = 0;
    await renderNative(
      <Harness headerEnd={<AppText>bell</AppText>}>
        <Filled />
      </Harness>
    );

    expect(screen.getByText('actions')).toBeOnTheScreen();
    expect(screen.getByText('center')).toBeOnTheScreen();
    expect(screen.getByText('bell')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Back' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Create' })).toBeOnTheScreen();
    expect(renders).toBeLessThan(4);
  });

  it('hides the title on phones unless asked, and shows it when wide', async () => {
    const phone = await renderNative(
      <Harness>
        <Filled />
      </Harness>
    );
    expect(screen.queryByText('Bills')).toBeNull();
    await phone.unmount();

    const titled = await renderNative(
      <Harness showTitleOnMobile>
        <Filled />
      </Harness>
    );
    expect(screen.getByRole('header', { name: 'Bills' })).toBeOnTheScreen();
    await titled.unmount();

    setViewport(1200);
    await renderNative(
      <Harness>
        <Filled />
      </Harness>
    );
    expect(screen.getByText('Bills')).toBeOnTheScreen();
    expect(screen.getByText('center')).toBeOnTheScreen();
  });

  it('runs the latest back action and restores the one underneath', async () => {
    const first = jest.fn();
    const second = jest.fn();
    const Back = ({ action }: { action: () => void }) => {
      useBackAction(() => action());

      return null;
    };
    const Stacked = () => {
      const [isPushed, setIsPushed] = useState(false);

      return (
        <>
          <Back action={first} />
          {isPushed && <Back action={second} />}
          <IconButton icon="add" label="toggle" onPress={() => setIsPushed(value => !value)} />
        </>
      );
    };
    await renderNative(
      <Harness backLabel="Return">
        <Stacked />
      </Harness>
    );

    await press('button', 'toggle');
    await press('button', 'Return');
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();

    await press('button', 'toggle');
    await press('button', 'Return');
    expect(first).toHaveBeenCalledTimes(1);
  });

  it('has no back button until one is registered', async () => {
    const Root = () => {
      useBackAction(null);

      return null;
    };
    await renderNative(
      <Harness>
        <Root />
      </Harness>
    );

    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();
  });
});

describe('brand and theme controls', () => {
  it('names the icon when the wordmark is hidden', async () => {
    await renderNative(<BrandLogo icon="https://example.test/logo.png" name="Acme" />);
    expect(screen.getByText('Acme')).toBeOnTheScreen();

    await screen.rerender(
      <BrandLogo icon={<AppText>icon</AppText>} name="Acme" showWordmark={false} />
    );
    expect(screen.queryByText('Acme')).toBeNull();
    expect(screen.getByRole('image', { name: 'Acme' })).toBeOnTheScreen();
  });

  it('toggles the color mode', async () => {
    await renderNative(<ThemeToggleButton />);
    expect(screen.getByTestId('icon-light-mode', { includeHiddenElements: true })).toBeTruthy();

    await press('button', 'Toggle color theme');

    expect(screen.getByTestId('icon-dark-mode', { includeHiddenElements: true })).toBeTruthy();
  });
});

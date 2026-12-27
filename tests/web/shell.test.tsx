import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
import { render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';

import {
  AppLayout,
  type AppNavigation,
  BottomNav,
  BrandLogo,
  findActiveItem,
  NavBar,
  PageHeaderProvider,
  Sidebar,
  SidebarFooterButton,
  ThemeToggleButton,
  useNavBarActions,
  useNavBarCenter,
  usePageHeader,
  usePrimaryAction,
} from '../../src/web/shell';
import { getActiveRowTop } from '../../src/web/shell/sidebar/highlight';
import { useSwipeReleasePosition } from '../../src/web/shell/sidebar/useSwipeReleasePosition';
import { AppThemeProvider } from '../../src/web/theme';
import { renderUI, setViewport } from './utils';

const home = { title: 'Home', icon: HomeIcon, route: '/home' };
const tasks = { title: 'Tasks', icon: HomeIcon, route: '/tasks', badge: 7 };
const members = { title: 'Members', icon: HomeIcon, route: '/members' };

const navigation: AppNavigation = {
  sidebar: [
    { id: 'main', items: [home, tasks] },
    { id: 'manage', title: 'Manage', icon: SettingsIcon, items: [members] },
  ],
  drawer: [{ id: 'manage', title: 'Manage', items: [members] }],
  bottom: [home, tasks],
};

const onCreate = vi.fn();

const Page = () => {
  const [count, setCount] = useState(0);

  usePageHeader('Page title');
  // Deliberately unstable values: they must not loop.
  usePrimaryAction(() => onCreate(count));
  useNavBarActions(<button onClick={() => setCount(count + 1)}>count {count}</button>);
  useNavBarCenter(<span>center slot</span>);

  return <p>page body</p>;
};

const app = (
  <Routes>
    <Route element={<AppLayout navigation={navigation} />}>
      <Route path="*" element={<Page />} />
    </Route>
  </Routes>
);

describe('AppLayout', () => {
  it('renders the desktop shell and the page header slots', async () => {
    setViewport(1280);
    renderUI(app, { route: '/home' });

    expect(screen.getByRole('heading', { name: 'Page title' })).toBeInTheDocument();
    expect(screen.getByText('center slot')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Home/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Create' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'count 0' }));
    expect(screen.getByRole('button', { name: 'count 1' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
  });

  it('runs the latest primary action from the bottom navigation', async () => {
    setViewport(390);
    renderUI(app, { route: '/home' });

    await userEvent.click(screen.getByRole('button', { name: 'count 0' }));
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(onCreate).toHaveBeenLastCalledWith(1);
    expect(screen.queryByRole('heading', { name: 'Page title' })).not.toBeInTheDocument();
  });
});

describe('shell parts', () => {
  it('opens a sidebar group when it holds the current page', () => {
    setViewport(1280);
    renderUI(
      <Sidebar
        sections={navigation.sidebar}
        mobileOpen={false}
        onMobileOpen={() => {}}
        onMobileClose={() => {}}
      />,
      { route: '/members' }
    );

    expect(screen.getByRole('button', { name: 'Manage' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Members' })).toBeInTheDocument();
  });

  it('opens and closes a titled section without an icon', async () => {
    setViewport(1280);
    const sections = [
      { id: 'main', title: 'Main', items: [home] },
      { id: 'more', title: 'More', collapsible: true, items: [members] },
    ];
    renderUI(
      <Sidebar
        sections={sections}
        mobileOpen={false}
        onMobileOpen={() => {}}
        onMobileClose={() => {}}
      />,
      { route: '/home' }
    );

    const title = screen.getByRole('button', { name: 'More' });
    expect(title).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Main' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Members' })).not.toBeInTheDocument();

    title.focus();
    await userEvent.keyboard('{Enter}');
    expect(title).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Members' })).toBeInTheDocument();

    await userEvent.click(title);
    expect(title).toHaveAttribute('aria-expanded', 'false');
  });

  it('remembers collapsed drawer sections', async () => {
    setViewport(390);
    renderUI(
      <Sidebar
        sections={navigation.sidebar}
        drawerSections={navigation.drawer}
        storageKey="test:sections"
        mobileOpen
        onMobileOpen={() => {}}
        onMobileClose={() => {}}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Manage' }));

    expect(window.localStorage.getItem('test:sections')).toBe('["manage"]');
  });

  it('computes the highlight offset past headers and closed groups', () => {
    const params = {
      sections: navigation.sidebar,
      variant: 'desktop' as const,
      expanded: true,
      isSectionOpen: () => true,
    };

    expect(getActiveRowTop({ ...params, activeItem: home })).toBe(10);
    // 8 padding + two 44px rows + 44px toggle row + 2px gap
    expect(getActiveRowTop({ ...params, activeItem: members })).toBe(142);
    expect(getActiveRowTop({ ...params, activeItem: undefined })).toBeNull();

    const titleOnly = { id: 'more', title: 'More', collapsible: true, items: [members] };

    // 8 padding + 36px title toggle + 2px gap
    expect(getActiveRowTop({ ...params, sections: [titleOnly], activeItem: members })).toBe(46);
  });

  it('prefers the most specific active route', () => {
    const nested = { ...home, route: '/home/reports' };

    expect(findActiveItem([home, nested], '/home/reports/1')).toBe(nested);
    expect(findActiveItem([home], '/homepage')).toBeUndefined();
  });

  it('BottomNav shows badges and renders nothing on desktop', () => {
    setViewport(390);
    const { unmount } = renderUI(<BottomNav items={navigation.bottom} />, { route: '/tasks' });

    expect(within(screen.getByRole('link', { name: /Tasks/ })).getByText('7')).toBeInTheDocument();
    unmount();

    setViewport(1280);
    renderUI(<BottomNav items={navigation.bottom} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('BottomNav shows the create button only while the page has an action', async () => {
    setViewport(390);
    const Creating = () => {
      usePrimaryAction(() => {});

      return null;
    };
    const ui = (hasAction: boolean) => (
      <PageHeaderProvider>
        {hasAction && <Creating />}
        <BottomNav items={navigation.bottom} createButtonProps={{ 'data-tour': 'create' }} />
      </PageHeaderProvider>
    );
    const { rerender } = renderUI(ui(true));

    expect(screen.getByRole('button', { name: 'Create' })).toHaveAttribute('data-tour', 'create');

    rerender(ui(false));

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Create' })).not.toBeInTheDocument()
    );
  });

  it('shows the drawer close button on phones only', () => {
    const ui = (
      <Sidebar
        sections={navigation.sidebar}
        mobileOpen
        onMobileOpen={() => {}}
        onMobileClose={() => {}}
      />
    );
    setViewport(390);
    const { unmount } = renderUI(ui);
    expect(screen.getByRole('button', { name: 'Close menu' })).toBeInTheDocument();
    unmount();

    setViewport(720);
    renderUI(ui);
    expect(screen.queryByRole('button', { name: 'Close menu' })).not.toBeInTheDocument();
  });

  it('makes the phone drawer narrower than the sidebar', () => {
    setViewport(390);
    renderUI(
      <Sidebar
        sections={navigation.sidebar}
        mobileOpen
        onMobileOpen={() => {}}
        onMobileClose={() => {}}
      />
    );

    const paper = document.querySelector('.MuiDrawer-paper');

    expect(paper).not.toBeNull();
    expect(getComputedStyle(paper as Element).width).toBe('246px');
  });

  it('starts the drawer slide from where a swipe let go', () => {
    const { result } = renderHook(() => useSwipeReleasePosition());
    const paper = document.createElement('div');
    const slideStarts: string[] = [];
    Object.defineProperty(paper, 'offsetWidth', {
      get: () => {
        slideStarts.push(`${paper.style.transform} / ${paper.style.transition}`);

        return 246;
      },
    });
    result.current.onEnter(paper);
    paper.style.transform = 'translate(164px, 0px)';

    document.dispatchEvent(new Event('touchend'));
    // What MUI's Slide leaves on the paper as it starts to slide out.
    paper.style.transform = 'translateX(246px)';
    paper.style.transition = 'transform 195ms';
    result.current.onExiting(paper);

    expect(slideStarts).toEqual(['translate(164px, 0px) / none']);
    expect(paper.style.transform).toBe('translateX(246px)');
    expect(paper.style.transition).toBe('transform 195ms');
  });

  it('leaves a slide alone when no swipe just ended', async () => {
    const { result } = renderHook(() => useSwipeReleasePosition());
    const paper = document.createElement('div');
    result.current.onEnter(paper);
    paper.style.transform = 'translate(164px, 0px)';
    document.dispatchEvent(new Event('touchend'));
    await new Promise(resolve => requestAnimationFrame(resolve));

    paper.style.transform = 'none';
    result.current.onEntering(paper);

    expect(paper.style.transform).toBe('none');
    expect(paper.style.transition).toBe('');
  });

  it('NavBar offers the drawer on mobile', async () => {
    setViewport(390);
    const onMobileOpen = vi.fn();
    renderUI(
      <PageHeaderProvider>
        <NavBar onMobileOpen={onMobileOpen} sidebarExpanded onToggleSidebar={() => {}} />
      </PageHeaderProvider>
    );

    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(onMobileOpen).toHaveBeenCalledOnce();
  });

  it('ThemeToggleButton toggles inside a provider and hides outside one', async () => {
    const outside = renderUI(<ThemeToggleButton />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    outside.unmount();

    render(
      <AppThemeProvider storageKey="test:toggle">
        <ThemeToggleButton />
      </AppThemeProvider>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Toggle color theme' }));

    expect(window.localStorage.getItem('test:toggle')).toBe('light');
  });

  it('SidebarFooterButton and BrandLogo render', () => {
    renderUI(
      <>
        <SidebarFooterButton icon={HomeIcon} label="Feedback" />
        <BrandLogo icon="/icon.png" name="Household" />
      </>
    );

    expect(screen.getByRole('button', { name: 'Feedback' })).toBeInTheDocument();
    expect(screen.getByText('Household')).toBeInTheDocument();
  });
});

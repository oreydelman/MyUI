import ChecklistIcon from '@mui/icons-material/Checklist';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EventIcon from '@mui/icons-material/Event';
import FeedbackOutlinedIcon from '@mui/icons-material/FeedbackOutlined';
import GroupIcon from '@mui/icons-material/Group';
import HomeIcon from '@mui/icons-material/Home';
import SettingsIcon from '@mui/icons-material/Settings';
import { Card, CardContent, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Route, Routes } from 'react-router-dom';

import { PageLayout } from '../src/web/layout';
import {
  AppLayout,
  type AppNavigation,
  BottomNav,
  BrandLogo,
  NavBar,
  PageHeaderProvider,
  Sidebar,
  SidebarFooterButton,
  ThemeToggleButton,
  usePageHeader,
  usePrimaryAction,
} from '../src/web/shell';

const meta: Meta = { title: 'Shell/Components', parameters: { layout: 'fullscreen' } };

export default meta;

const home = { title: 'Home', icon: DashboardIcon, route: '/home' };
const tasks = { title: 'Tasks', icon: ChecklistIcon, route: '/tasks', badge: 3 };
const calendar = { title: 'Calendar', icon: EventIcon, route: '/calendar' };
const members = { title: 'Members', icon: GroupIcon, route: '/members' };
const settings = { title: 'Settings', icon: SettingsIcon, route: '/settings' };

const navigation: AppNavigation = {
  sidebar: [
    { id: 'daily', items: [home, tasks] },
    { id: 'plan', title: 'Plan', items: [calendar] },
    { id: 'manage', title: 'Manage', icon: SettingsIcon, items: [members] },
    { id: 'more', title: 'More', collapsible: true, items: [settings] },
  ],
  drawer: [{ id: 'manage', title: 'Manage', items: [settings] }],
  bottom: [home, tasks, calendar, members],
};

const brand = {
  logo: <BrandLogo icon={<HomeIcon color="primary" />} name="Household" />,
  collapsedLogo: (
    <BrandLogo
      icon={<HomeIcon color="primary" />}
      iconSize={40}
      name="Household"
      showWordmark={false}
    />
  ),
  homeRoute: '/home',
};

const footer = <SidebarFooterButton icon={FeedbackOutlinedIcon} label="Send feedback" />;

const DemoPage = () => {
  usePageHeader('Home');
  usePrimaryAction(() => window.alert('Create'));

  return (
    <PageLayout hasNaturalHeight>
      <Card>
        <CardContent>
          <Typography>Resize the preview below 900px to see the mobile shell.</Typography>
        </CardContent>
      </Card>
    </PageLayout>
  );
};

export const AppLayoutStory: StoryObj = {
  name: 'AppLayout',
  render: () => (
    <Routes>
      <Route element={<AppLayout navigation={navigation} sidebar={{ brand, footer }} />}>
        <Route path="*" element={<DemoPage />} />
      </Route>
    </Routes>
  ),
};

export const NavBarStory: StoryObj = {
  name: 'NavBar',
  render: () => (
    <PageHeaderProvider>
      <NavBar onMobileOpen={() => {}} sidebarExpanded onToggleSidebar={() => {}} />
    </PageHeaderProvider>
  ),
};

export const SidebarStory: StoryObj = {
  name: 'Sidebar',
  render: () => (
    <Sidebar
      sections={navigation.sidebar}
      brand={brand}
      footer={footer}
      mobileOpen
      onMobileOpen={() => {}}
      onMobileClose={() => {}}
    />
  ),
};

export const CollapsedSidebar: StoryObj = {
  render: () => (
    <Sidebar
      sections={navigation.sidebar}
      brand={brand}
      footer={footer}
      expanded={false}
      mobileOpen={false}
      onMobileOpen={() => {}}
      onMobileClose={() => {}}
    />
  ),
};

export const BottomNavStory: StoryObj = {
  name: 'BottomNav (narrow viewport)',
  render: () => (
    <PageHeaderProvider>
      <DemoPage />
      <BottomNav items={navigation.bottom} />
    </PageHeaderProvider>
  ),
};

export const BrandLogoStory: StoryObj = {
  name: 'BrandLogo',
  render: () => <BrandLogo icon={<HomeIcon color="primary" />} name="Household" />,
};

export const ThemeToggle: StoryObj = { render: () => <ThemeToggleButton /> };

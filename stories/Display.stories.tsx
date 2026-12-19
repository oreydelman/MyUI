import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import LogoutIcon from '@mui/icons-material/Logout';
import PetsIcon from '@mui/icons-material/Pets';
import SettingsIcon from '@mui/icons-material/Settings';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Box, Switch, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { TILT_PERSPECTIVE, useTilt } from '../src/web/hooks';
import { Column, Row } from '../src/web/layout';
import {
  AccountMenu,
  ActionFab,
  ActionMenu,
  Avatar,
  CardGrid,
  ClickableCard,
  EditableText,
  EditDeleteButtons,
  ExpandableSection,
  FileDropZone,
  FilterChips,
  IconFrame,
  InfoTooltip,
  ListRow,
  MenuTriggerButton,
  MetricChip,
  QuickPickChip,
  SectionCard,
  SettingsGroup,
  SettingsRow,
  ViewAllLink,
} from '../src/web/ui';

const meta: Meta = { title: 'UI/Display and actions' };

export default meta;

const EntityCard = () => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <CardGrid>
      <ClickableCard onClick={() => {}}>
        <Row spacing={1.5} alignItems="center">
          <IconFrame icon={PetsIcon} color="success" />
          <Typography variant="subtitle1" fontWeight={600} noWrap flex={1} minWidth={0}>
            A very long entity name that has to truncate — שם ארוך מאוד
          </Typography>
          <MenuTriggerButton onClick={event => setAnchor(event.currentTarget)} />
        </Row>
      </ClickableCard>
      <ActionMenu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        items={[
          { label: 'Edit', icon: EditIcon, onClick: () => {} },
          { label: 'Delete', color: 'error', disabled: true, tooltip: 'In use', onClick: () => {} },
        ]}
      />
    </CardGrid>
  );
};

export const ClickableCardWithActionMenu: StoryObj = {
  name: 'ClickableCard, ActionMenu, MenuTriggerButton, CardGrid',
  render: () => <EntityCard />,
};

export const AccountMenuStory: StoryObj = {
  name: 'AccountMenu',
  render: () => (
    <Row spacing={4} sx={{ pt: 24 }}>
      {[false, true].map(isCompact => (
        <AccountMenu
          badge="Premium"
          key={String(isCompact)}
          isCompact={isCompact}
          name="Dana Levi"
          email="dana@example.com"
          items={[
            { label: 'Settings', icon: SettingsIcon, onClick: () => {} },
            {
              label: 'Log out',
              icon: LogoutIcon,
              color: 'error',
              hasDivider: true,
              onClick: () => {},
            },
          ]}
        />
      ))}
    </Row>
  ),
};

export const IconFrameStory: StoryObj = {
  name: 'IconFrame',
  render: () => (
    <Row spacing={2}>
      <IconFrame />
      <IconFrame icon={PetsIcon} color="primary" />
      <IconFrame icon={PetsIcon} color="warning" size="small" />
    </Row>
  ),
};

export const SectionCardStory: StoryObj = {
  name: 'SectionCard, ListRow, ViewAllLink',
  render: () => (
    <SectionCard title="Today" action={<ViewAllLink to="/tasks" />}>
      <Column>
        <ListRow
          icon={<IconFrame icon={PetsIcon} color="success" />}
          title="Feed the cat"
          subtitle="Every day"
          value="08:00"
          onClick={() => {}}
        />
        <ListRow title="Read only row" subtitle="No click" />
      </Column>
    </SectionCard>
  ),
};

export const Settings: StoryObj = {
  name: 'SettingsGroup, SettingsRow, ExpandableSection',
  render: () => (
    <Column spacing={2} maxWidth={480}>
      <SettingsGroup title="Preferences">
        <SettingsRow label="Notifications" helper="A daily summary">
          <Switch defaultChecked />
        </SettingsRow>
        <SettingsRow label="Compact lists">
          <Switch />
        </SettingsRow>
      </SettingsGroup>
      <ExpandableSection title="Advanced" defaultExpanded>
        <SettingsRow label="Beta features">
          <Switch />
        </SettingsRow>
      </ExpandableSection>
    </Column>
  ),
};

const Chips = () => {
  const [status, setStatus] = useState<'open' | 'done'>('open');

  return (
    <Column spacing={2} alignItems="flex-start">
      <FilterChips
        value={status}
        onChange={setStatus}
        options={[
          { value: 'open', label: 'Open' },
          { value: 'done', label: 'Done' },
        ]}
      />
      <Row spacing={1}>
        <QuickPickChip label="Milk" trailing="×2" />
        <QuickPickChip label="Bread" isActive />
      </Row>
      <Row spacing={1} alignItems="center">
        <MetricChip
          label="+12%"
          color="success"
          icon={TrendingUpIcon}
          tooltip="vs last week"
          isLtr
        />
        <MetricChip label="Overdue" color="warning" />
        <InfoTooltip content="Counted from the first day of the month." />
      </Row>
    </Column>
  );
};

export const ChipsStory: StoryObj = {
  name: 'FilterChips, QuickPickChip, MetricChip, InfoTooltip',
  render: () => <Chips />,
};

export const EditDeleteButtonsStory: StoryObj = {
  name: 'EditDeleteButtons',
  render: () => (
    <Column spacing={1}>
      <EditDeleteButtons onEdit={() => undefined} onDelete={() => undefined} />
      <EditDeleteButtons onDelete={() => undefined} />
      <EditDeleteButtons disabled onEdit={() => undefined} onDelete={() => undefined} />
    </Column>
  ),
};

export const ActionFabStory: StoryObj = {
  name: 'ActionFab',
  render: () => (
    <ActionFab
      actions={[
        { label: 'Add item', icon: <AddIcon />, onClick: () => {} },
        { label: 'Add pet', icon: <PetsIcon />, onClick: () => {} },
      ]}
    />
  ),
};

const People = () => {
  const [title, setTitle] = useState('Life insurance · Migdal');

  return (
    <Column spacing={3}>
      <Row spacing={1.5} alignItems="center">
        <Avatar name="Dana Levi" size="small" />
        <Avatar name="Dana Levi" />
        <Avatar name="דנה לוי" size="large" color="secondary" />
        <Avatar size="large" />
        <Avatar src="https://example.invalid/broken.png" name="Broken Photo" isHighlighted />
      </Row>
      <EditableText value={title} onChange={setTitle} placeholder="Add a title" />
      <EditableText value="" onChange={() => {}} placeholder="Empty: shows the placeholder" />
    </Column>
  );
};

export const PeopleStory: StoryObj = {
  name: 'Avatar, EditableText',
  render: () => <People />,
};

export const FileDropZoneStory: StoryObj = {
  name: 'FileDropZone',
  render: () => (
    <FileDropZone
      accept=".pdf"
      hint="PDF, up to 10 MB"
      note="Read on this device only. Nothing is uploaded."
      onFiles={() => {}}
    />
  ),
};

const TiltCard = ({ hoverScope }: { hoverScope: 'window' | 'element' }) => {
  const cardRef = useTilt({ hoverScope });

  return (
    <Box sx={{ perspective: `${TILT_PERSPECTIVE}px`, width: 280 }}>
      <Box
        ref={cardRef}
        sx={{
          aspectRatio: '1.586',
          borderRadius: 2.5,
          bgcolor: 'primary.dark',
          color: 'primary.contrastText',
          p: 3,
          transformStyle: 'preserve-3d',
        }}
      >
        <Typography variant="h6">hoverScope: {hoverScope}</Typography>
      </Box>
    </Box>
  );
};

export const TiltStory: StoryObj = {
  name: 'useTilt',
  render: () => (
    <Row spacing={6} flexWrap="wrap" useFlexGap>
      <TiltCard hoverScope="window" />
      <TiltCard hoverScope="element" />
    </Row>
  ),
};

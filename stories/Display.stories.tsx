import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PetsIcon from '@mui/icons-material/Pets';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Switch, Typography } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { Column, Row } from '../src/web/layout';
import {
  ActionFab,
  ActionMenu,
  CardGrid,
  ClickableCard,
  ExpandableSection,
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

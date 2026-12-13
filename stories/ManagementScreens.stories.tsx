import PetsIcon from '@mui/icons-material/Pets';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { ToggleGroup } from '../src/web/inputs';
import { Column } from '../src/web/layout';
import {
  AddTile,
  Avatar,
  CardGrid,
  CardStack,
  ClickableCard,
  EmptyState,
  IconFrame,
  MenuTriggerButton,
  MetricChip,
} from '../src/web/ui';

const meta: Meta = { title: 'UI/Management screens' };

export default meta;

const LONG_NAME = 'כרטיס אשראי של הבנק הבינלאומי הראשון לישראל בע"מ - חשבון משותף';

export const WalletStack: StoryObj = {
  render: () => (
    <Column sx={{ maxWidth: 420 }}>
      <CardStack
        items={[
          {
            id: 'a',
            title: 'Visa',
            badge: 'Primary',
            caption: '•••• 4242 · Billing day 10',
            action: <MenuTriggerButton onClick={() => undefined} />,
            onClick: () => undefined,
          },
          {
            id: 'b',
            title: LONG_NAME,
            caption: '•••• 1881',
            action: <MenuTriggerButton onClick={() => undefined} />,
            tone: 'neutral',
          },
          {
            id: 'c',
            title: 'Mastercard',
            caption: '•••• 0007',
            action: <MenuTriggerButton onClick={() => undefined} />,
          },
        ]}
        mark="LYRA"
      />
    </Column>
  ),
};

export const AddTiles: StoryObj = {
  render: () => (
    <Column spacing={2}>
      <CardGrid columns={{ xs: 2, md: 3 }}>
        <ClickableCard onClick={() => undefined} isHighlighted>
          <Column spacing={1}>
            <Avatar name="Leumi" />
            <MetricChip label="Primary" />
          </Column>
        </ClickableCard>
        <ClickableCard onClick={() => undefined}>
          <IconFrame icon={PetsIcon} variant="raised" color="success" />
        </ClickableCard>
        <AddTile label="New account" onClick={() => undefined} />
      </CardGrid>
      <AddTile
        variant="bar"
        label="Add payment method"
        description="Card, bank, cash"
        onClick={() => undefined}
      />
    </Column>
  ),
};

export const CompactInvitation: StoryObj = {
  render: () => (
    <EmptyState
      align="start"
      title="Add a second card"
      description="With different billing days, the end-of-month number is accurate."
      action={{ label: 'Add payment method', onClick: () => undefined }}
    />
  ),
};

const ToggleDemo = () => {
  const [value, setValue] = useState('Expense');

  return (
    <ToggleGroup
      value={value}
      onChange={setValue}
      options={[
        { value: 'Expense', label: 'Expenses', color: 'error' },
        { value: 'Income', label: 'Income', color: 'success' },
      ]}
    />
  );
};

export const ControlledToggle: StoryObj = { render: () => <ToggleDemo /> };

import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import HomeIcon from '@mui/icons-material/Home';
import PetsIcon from '@mui/icons-material/Pets';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ViewAgendaOutlined from '@mui/icons-material/ViewAgendaOutlined';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';
import { type ReactNode, useState } from 'react';
import { type FieldValues, FormProvider, useForm } from 'react-hook-form';

import { DaySelector, MonthSelector, RHFDatePicker } from '../src/web/date';
import {
  buildGroupedItems,
  MultiSelectChip,
  RHFGroupedSelect,
  RHFIconPicker,
  RHFSelect,
  RHFSwitch,
  RHFToggleGroup,
  SegmentedToggle,
  TextInput,
} from '../src/web/inputs';
import { Column } from '../src/web/layout';

const meta: Meta = {
  title: 'Inputs/Components',
  decorators: [
    Story => (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Column spacing={2} maxWidth={420}>
          <Story />
        </Column>
      </LocalizationProvider>
    ),
  ],
};

export default meta;

const Form = ({ children, values = {} }: { children: ReactNode; values?: FieldValues }) => {
  const methods = useForm({ defaultValues: values, mode: 'all' });

  return (
    <FormProvider {...methods}>
      <Column spacing={2}>{children}</Column>
    </FormProvider>
  );
};

const rooms = [
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'garden', label: 'Garden' },
];

export const TextInputStory: StoryObj = {
  name: 'TextInput',
  render: () => (
    <Form values={{ title: '', count: 15000, notes: '' }}>
      <TextInput name="title" label="Title" required />
      <TextInput name="count" label="Quantity" type="number" thousandSeparators min={0} />
      <TextInput name="notes" label="Notes" multiline minRows={3} />
    </Form>
  ),
};

export const RHFSelectStory: StoryObj = {
  name: 'RHFSelect',
  render: () => (
    <Form values={{ room: '' }}>
      <RHFSelect name="room" label="Room" options={rooms} />
    </Form>
  ),
};

export const RHFGroupedSelectStory: StoryObj = {
  name: 'RHFGroupedSelect',
  render: () => (
    <Form values={{ place: '' }}>
      <RHFGroupedSelect
        name="place"
        label="Place"
        groups={[
          { label: 'Inside', options: [rooms[0]] },
          { label: 'Outside', options: [rooms[1]] },
        ]}
      />
    </Form>
  ),
};

export const RHFSwitchStory: StoryObj = {
  name: 'RHFSwitch',
  render: () => (
    <Form values={{ remind: true }}>
      <RHFSwitch name="remind" label="Remind me" helper="The evening before" />
    </Form>
  ),
};

export const RHFToggleGroupStory: StoryObj = {
  name: 'RHFToggleGroup',
  render: () => (
    <Form values={{ direction: 'down' }}>
      <RHFToggleGroup
        name="direction"
        label="Direction"
        options={[
          { value: 'down', label: 'Down', icon: TrendingDownIcon, color: 'error' },
          { value: 'up', label: 'Up', icon: TrendingUpIcon, color: 'success' },
        ]}
      />
    </Form>
  ),
};

export const RHFIconPickerStory: StoryObj = {
  name: 'RHFIconPicker',
  render: () => (
    <Form values={{ icon: 'Home' }}>
      <RHFIconPicker name="icon" label="Icon" icons={{ Home: HomeIcon, Pets: PetsIcon }} />
    </Form>
  ),
};

export const RHFDatePickerStory: StoryObj = {
  name: 'RHFDatePicker',
  render: () => (
    <Form values={{ due: '', month: '' }}>
      <RHFDatePicker name="due" label="Due date" />
      <RHFDatePicker name="month" label="Month" monthYearOnly />
    </Form>
  ),
};

const Segmented = () => {
  const [range, setRange] = useState<'week' | 'month' | 'year'>('week');

  return (
    <SegmentedToggle
      ariaLabel="Range"
      value={range}
      onChange={setRange}
      options={[
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
      ]}
    />
  );
};

export const SegmentedToggleEqualWidthStory: StoryObj = {
  name: 'SegmentedToggle equal width',
  render: () => (
    <SegmentedToggle
      equalWidth
      ariaLabel="Person"
      value="short"
      onChange={() => undefined}
      options={[
        { value: 'long', label: 'Elisabeth' },
        { value: 'short', label: 'Or' },
      ]}
    />
  ),
};

export const SegmentedToggleStory: StoryObj = {
  name: 'SegmentedToggle',
  render: () => <Segmented />,
};

const IconSegmented = () => {
  const [view, setView] = useState<'cards' | 'grid' | 'list'>('cards');

  return (
    <SegmentedToggle
      ariaLabel="View"
      value={view}
      onChange={setView}
      options={[
        { value: 'cards', label: 'Cards', icon: ViewAgendaOutlined, iconOnly: true },
        { value: 'grid', label: 'Grid', icon: GridViewOutlined, iconOnly: true },
        { value: 'list', label: 'List', icon: ViewListOutlined, iconOnly: true },
      ]}
    />
  );
};

export const SegmentedToggleIconsStory: StoryObj = {
  name: 'SegmentedToggle icons only',
  render: () => <IconSegmented />,
};

const MultiSelect = () => {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <MultiSelectChip
      label="Rooms"
      selectedIds={selected}
      onChange={setSelected}
      items={buildGroupedItems([
        { label: 'Inside', items: [{ id: 'kitchen', label: 'Kitchen' }] },
        { label: 'Outside', items: [{ id: 'garden', label: 'Garden' }] },
      ])}
    />
  );
};

export const MultiSelectChipStory: StoryObj = {
  name: 'MultiSelectChip',
  render: () => <MultiSelect />,
};

const Month = () => {
  const [month, setMonth] = useState(() => dayjs().startOf('month'));

  return <MonthSelector value={month} onChange={setMonth} />;
};

const Day = () => {
  const [day, setDay] = useState(() => dayjs().startOf('day'));

  return <DaySelector value={day} onChange={setDay} />;
};

export const MonthSelectorStory: StoryObj = { name: 'MonthSelector', render: () => <Month /> };
export const DaySelectorStory: StoryObj = { name: 'DaySelector', render: () => <Day /> };

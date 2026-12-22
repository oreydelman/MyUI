import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import HomeIcon from '@mui/icons-material/Home';
import PetsIcon from '@mui/icons-material/Pets';
import ViewAgendaOutlined from '@mui/icons-material/ViewAgendaOutlined';
import ViewListOutlined from '@mui/icons-material/ViewListOutlined';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { createRef } from 'react';

import { DaySelector, MonthSelector, RHFDatePicker } from '../../src/web/date';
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
  ToggleGroup,
} from '../../src/web/inputs';
import { renderInForm, renderUI, setViewport } from './utils';

beforeEach(() => setViewport(1280));

const options = [
  { value: 'a', label: 'Apple' },
  { value: 'b', label: 'Banana' },
];

describe('TextInput', () => {
  it('forwards its ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    renderInForm(<TextInput ref={ref} name="title" label="Title" />);

    expect(ref.current).toBe(screen.getByLabelText('Title'));
  });

  it('stores numbers, and null when empty', async () => {
    const { form } = renderInForm(<TextInput name="count" label="Count" type="number" />);
    const input = screen.getByLabelText('Count');

    await userEvent.type(input, '42');
    expect(form().getValues('count')).toBe(42);

    await userEvent.clear(input);
    expect(form().getValues('count')).toBeNull();
  });

  it('steps a number with its own arrows, stopping at the bounds', async () => {
    const { form } = renderInForm(
      <TextInput name="count" label="Count" type="number" min={0} max={2} />
    );

    expect(screen.getByRole('button', { name: 'Decrease' })).not.toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    await userEvent.click(screen.getByRole('button', { name: 'Increase' }));
    expect(form().getValues('count')).toBe(2);
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Decrease' }));
    expect(form().getValues('count')).toBe(1);
  });

  it('keeps stepping, faster, while an arrow is held', () => {
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    const { form } = renderInForm(<TextInput name="count" label="Count" type="number" />);
    const increase = screen.getByRole('button', { name: 'Increase' });

    fireEvent.pointerDown(increase);
    expect(form().getValues('count')).toBe(1);

    act(() => vi.advanceTimersByTime(400));
    expect(form().getValues('count')).toBe(2);

    // Each repeat comes sooner than the last.
    [150, 128, 109].forEach(interval => act(() => vi.advanceTimersByTime(interval)));
    expect(form().getValues('count')).toBe(5);

    fireEvent.pointerUp(increase);
    act(() => vi.advanceTimersByTime(1000));
    expect(form().getValues('count')).toBe(5);
  });

  it('leaves the arrows off when asked', () => {
    renderInForm(<TextInput name="count" label="Count" type="number" stepper={false} />);

    expect(screen.queryByRole('button', { name: 'Increase' })).toBeNull();
  });

  it('groups thousands without changing the stored number', async () => {
    const { form } = renderInForm(
      <TextInput name="count" label="Count" type="number" thousandSeparators />
    );

    await userEvent.type(screen.getByLabelText('Count'), '15000.50');

    expect(screen.getByLabelText('Count')).toHaveValue('15,000.50');
    expect(form().getValues('count')).toBe(15000.5);
  });

  it('shows rule messages', async () => {
    renderInForm(<TextInput name="title" label="Title" minLength={3} />);

    await userEvent.type(screen.getByLabelText('Title'), 'ab');

    expect(await screen.findByText('Title must be at least 3 characters')).toBeInTheDocument();
  });

  it('focuses the first invalid field', async () => {
    const { form } = renderInForm(<TextInput name="title" label="Title" required />);

    await act(() => form().handleSubmit(() => {})());

    expect(screen.getByLabelText('Title')).toHaveFocus();
  });
});

describe('selects and toggles', () => {
  it('RHFSelect writes the chosen value', async () => {
    const { form } = renderInForm(<RHFSelect name="fruit" label="Fruit" options={options} />, {
      fruit: '',
    });

    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));

    expect(form().getValues('fruit')).toBe('b');
  });

  it('RHFGroupedSelect shows group headers', async () => {
    renderInForm(
      <RHFGroupedSelect name="fruit" label="Fruit" groups={[{ label: 'Fresh', options }]} />,
      { fruit: '' }
    );

    await userEvent.click(screen.getByRole('combobox'));

    expect(screen.getByText('Fresh')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
  });

  it('RHFSwitch toggles a boolean', async () => {
    const { form } = renderInForm(<RHFSwitch name="on" label="Remind me" />, { on: false });

    await userEvent.click(screen.getByRole('switch', { name: /Remind me/ }));

    expect(form().getValues('on')).toBe(true);
  });

  it('RHFToggleGroup selects and never clears', async () => {
    const { form } = renderInForm(<RHFToggleGroup name="fruit" label="Fruit" options={options} />, {
      fruit: 'a',
    });

    await userEvent.click(screen.getByRole('button', { name: 'Banana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Banana' }));

    expect(form().getValues('fruit')).toBe('b');
  });

  it('ToggleGroup reports the chosen option and keeps one selected', async () => {
    const onChange = vi.fn();
    renderUI(<ToggleGroup options={options} value="a" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Banana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Apple' }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('SegmentedToggle reports the choice', async () => {
    const onChange = vi.fn();
    renderUI(<SegmentedToggle options={options} value="a" onChange={onChange} />);

    expect(screen.getByRole('button', { name: 'Apple' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Banana' }));

    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('SegmentedToggle with icons only keeps each label as the name', async () => {
    const onChange = vi.fn();
    renderUI(
      <SegmentedToggle
        ariaLabel="View"
        value="list"
        onChange={onChange}
        options={[
          { value: 'list', label: 'List', icon: ViewListOutlined, iconOnly: true },
          { value: 'grid', label: 'Grid', icon: GridViewOutlined, iconOnly: true },
          { value: 'cards', label: 'Cards', icon: ViewAgendaOutlined, iconOnly: true },
        ]}
      />
    );

    expect(screen.queryByText('Grid')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Cards' }));

    expect(onChange).toHaveBeenCalledWith('cards');
  });

  it('MultiSelectChip toggles items', async () => {
    const onChange = vi.fn();
    const items = buildGroupedItems([
      { label: 'Fruit', items: [{ id: 'a', label: 'Apple' }] },
      { label: 'Empty', items: [] },
    ]);
    renderUI(<MultiSelectChip label="Filter" items={items} selectedIds={[]} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
    expect(screen.queryByText('Empty')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Apple' }));

    expect(onChange).toHaveBeenCalledWith(['a']);
  });

  it('RHFIconPicker stores the picked icon name', async () => {
    const { form } = renderInForm(
      <RHFIconPicker name="icon" label="Icon" icons={{ Home: HomeIcon, Pets: PetsIcon }} />,
      { icon: 'Home' }
    );

    await userEvent.click(screen.getByLabelText('Icon'));
    await userEvent.type(screen.getByRole('textbox', { name: 'Search' }), 'pet');
    await userEvent.click(screen.getByRole('button', { name: 'Pets' }));

    expect(form().getValues('icon')).toBe('Pets');
  });
});

describe('date components', () => {
  const localized = (ui: React.ReactNode) => (
    <LocalizationProvider dateAdapter={AdapterDayjs}>{ui}</LocalizationProvider>
  );

  it('RHFDatePicker shows the stored date and validates', async () => {
    const { form } = renderInForm(
      localized(
        <>
          <RHFDatePicker name="due" label="Due" />
          <RHFDatePicker name="empty" label="Empty" required />
        </>
      ),
      { due: '2026-03-09', empty: '' }
    );

    expect(screen.getByDisplayValue('09/03/2026')).toBeInTheDocument();
    await act(() => form().handleSubmit(() => {})());
    expect(await screen.findByText('Empty is required')).toBeInTheDocument();
  });

  it('MonthSelector steps and jumps', async () => {
    const onChange = vi.fn();
    renderUI(
      <MonthSelector
        value={dayjs('2026-03-01')}
        minDate={dayjs('2026-01-01')}
        maxDate={dayjs('2026-12-31')}
        onChange={onChange}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(onChange.mock.lastCall![0].format('YYYY-MM-DD')).toBe('2026-04-01');

    await userEvent.click(screen.getByRole('button', { name: 'Mar 2026' }));
    await userEvent.click(screen.getByRole('button', { name: 'Jun' }));
    expect(onChange.mock.lastCall![0].format('YYYY-MM-DD')).toBe('2026-06-01');
  });

  it('DaySelector steps by day and opens the calendar', async () => {
    const onChange = vi.fn();
    renderUI(localized(<DaySelector value={dayjs('2026-03-09')} onChange={onChange} />));

    await userEvent.click(screen.getByRole('button', { name: 'Previous day' }));
    expect(onChange.mock.lastCall![0].format('YYYY-MM-DD')).toBe('2026-03-08');

    await userEvent.click(screen.getByRole('button', { name: /Open calendar/ }));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
    // A menu under the date on every screen, never the full-screen mobile dialog.
    expect(document.querySelector('.MuiPickerPopper-root')).toBeInTheDocument();
  });
});

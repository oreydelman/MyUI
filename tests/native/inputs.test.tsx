import { fireEvent, render, screen } from '@testing-library/react-native';
import { type ComponentRef, createRef, useState } from 'react';
import { StyleSheet, type TextInput, View } from 'react-native';

import {
  buildGroupedItems,
  DateInput,
  type DateInputProps,
  DaySelector,
  IconPickerInput,
  Input,
  MonthSelector,
  MultiSelectChip,
  NumberInput,
  SegmentedToggle,
  SelectInput,
  SwitchInput,
  ToggleGroup,
} from '../../src/native/inputs';
import { AppThemeProvider } from '../../src/native/theme';
import { renderNative, setViewport } from './utils';

beforeEach(() => setViewport(390));

const monthName = (date: Date) => `M${date.getMonth() + 1}`;
const weekdayName = (date: Date) => `D${date.getDay()}`;
const button = (name: string) => screen.getByRole('button', { name });

describe('Input', () => {
  it('shows the error instead of the helper and forwards its ref to the text input', async () => {
    const ref = createRef<ComponentRef<typeof TextInput>>();
    const onChangeText = jest.fn();
    const view = await renderNative(
      <Input ref={ref} label="Title" helperText="Short" onChangeText={onChangeText} />
    );

    expect(screen.getByText('Short')).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByLabelText('Title'), 'Milk');
    expect(onChangeText).toHaveBeenCalledWith('Milk');
    expect(typeof ref.current?.focus).toBe('function');

    await view.rerender(<Input label="Title" helperText="Short" error="Too long" />);
    expect(screen.getByText('Too long')).toBeOnTheScreen();
    expect(screen.queryByText('Short')).not.toBeOnTheScreen();
  });
});

describe('NumberInput', () => {
  const onChange = jest.fn();
  const Harness = () => {
    const [value, setValue] = useState<number | null>(1500);

    return (
      <>
        <NumberInput
          label="Amount"
          thousandSeparators
          value={value}
          onChange={next => {
            onChange(next);
            setValue(next);
          }}
        />
        <SegmentedToggle
          options={[{ value: 'reset', label: 'Reset' }]}
          value="none"
          onChange={() => setValue(7)}
        />
      </>
    );
  };

  it('steps with its arrows, stopping at the bounds', async () => {
    const onStep = jest.fn();
    await renderNative(<NumberInput label="Count" value={1} onChange={onStep} min={0} max={1} />);

    await fireEvent(screen.getByLabelText('Decrease'), 'pressIn');
    await fireEvent(screen.getByLabelText('Decrease'), 'pressOut');
    expect(onStep).toHaveBeenLastCalledWith(0);
    expect(screen.getByLabelText('Increase').props.accessibilityState).toMatchObject({
      disabled: true,
    });
  });

  it('groups thousands while typing and reports numbers', async () => {
    await renderNative(<Harness />);
    const field = screen.getByLabelText('Amount');

    expect(field.props.value).toBe('1,500');
    await fireEvent.changeText(field, '1234567.');
    expect(field.props.value).toBe('1,234,567.');
    expect(onChange).toHaveBeenLastCalledWith(1234567);

    await fireEvent.changeText(field, '1,234,567.505');
    expect(field.props.value).toBe('1,234,567.50');
    expect(onChange).toHaveBeenLastCalledWith(1234567.5);

    await fireEvent.changeText(field, '');
    expect(onChange).toHaveBeenLastCalledWith(null);

    await fireEvent.changeText(field, '-');
    expect(field.props.value).toBe('-');

    // A change from outside replaces what was typed.
    await fireEvent.press(button('Reset'));
    expect(field.props.value).toBe('7');
  });
});

describe('SelectInput', () => {
  it('picks an option from the sheet and closes it', async () => {
    const onChange = jest.fn();
    const onBlur = jest.fn();
    await renderNative(
      <SelectInput
        label="Room"
        value="a"
        onChange={onChange}
        onBlur={onBlur}
        options={[
          { value: 'a', label: 'Attic' },
          { value: 'b', label: 'Bathroom' },
          { value: 'c', label: 'Cellar', disabled: true },
        ]}
      />
    );

    expect(screen.getByText('Attic')).toBeOnTheScreen();
    await fireEvent.press(button('Room'));
    await fireEvent.press(button('Cellar'));
    expect(onChange).not.toHaveBeenCalled();

    await fireEvent.press(button('Bathroom'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(onBlur).toHaveBeenCalled();
    expect(screen.queryByTestId('bottom-sheet')).not.toBeOnTheScreen();
  });

  it('opens a dropdown under the field when asked', async () => {
    const onChange = jest.fn();
    const measure = jest
      .spyOn(View.prototype as unknown as { measureInWindow: () => void }, 'measureInWindow')
      .mockImplementation(((cb: (x: number, y: number, w: number, h: number) => void) =>
        cb(20, 100, 300, 56)) as never);
    await renderNative(
      <SelectInput
        label="Room"
        value="a"
        onChange={onChange}
        presentation="dropdown"
        options={[
          { value: 'a', label: 'Attic' },
          { value: 'b', label: 'Bathroom' },
        ]}
      />
    );

    await fireEvent.press(button('Room'));
    expect(screen.getByTestId('dropdown')).toBeOnTheScreen();
    expect(screen.queryByTestId('bottom-sheet')).not.toBeOnTheScreen();

    await fireEvent.press(button('Bathroom'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.queryByTestId('dropdown')).not.toBeOnTheScreen();
    measure.mockRestore();
  });

  it('lists groups under their headers, with numeric values', async () => {
    const onChange = jest.fn();
    await renderNative(
      <SelectInput<number>
        label="Who"
        value={null}
        onChange={onChange}
        groups={[
          { label: 'Adults', options: [{ value: 1, label: 'Dana' }] },
          { label: 'Kids', options: [{ value: 2, label: 'Noa' }] },
        ]}
      />
    );

    await fireEvent.press(button('Who'));
    expect(screen.getByText('Adults')).toBeOnTheScreen();
    await fireEvent.press(button('Noa'));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('says when there is nothing to choose', async () => {
    await renderNative(<SelectInput label="Room" value={null} onChange={() => {}} options={[]} />);

    await fireEvent.press(button('Room'));
    expect(screen.getByText('No options')).toBeOnTheScreen();
  });
});

describe('SwitchInput', () => {
  it('toggles from the switch and shows the helper', async () => {
    const onChange = jest.fn();
    await renderNative(
      <SwitchInput label="Remind me" helper="Evening" value={false} onChange={onChange} />
    );

    expect(screen.getByText('Evening')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('switch', { name: 'Remind me' }), 'valueChange', true);
    expect(onChange).toHaveBeenCalledWith(true);

    await fireEvent.press(screen.getByText('Remind me'));
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

describe('ToggleGroup', () => {
  const options = [
    { value: 'low', label: 'Low' },
    { value: 'high', label: 'High', color: 'error', icon: 'flag' as const },
  ];
  const layout = { nativeEvent: { layout: { width: 210, height: 50, x: 0, y: 0 } } };
  const thumb = () => StyleSheet.flatten(screen.getByTestId('toggle-thumb').props.style);

  it('reports a new choice and ignores a press on the selected one', async () => {
    const onChange = jest.fn();
    await renderNative(<ToggleGroup value="low" onChange={onChange} options={options} />);

    await fireEvent.press(screen.getByRole('radio', { name: 'Low' }));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'High' }));
    expect(onChange).toHaveBeenCalledWith('high');
    expect(screen.getByRole('radio', { name: 'Low' })).toBeChecked();
  });

  it.each([
    ['ltr', 100],
    ['rtl', -100],
  ] as const)('moves the thumb toward the end in %s', async (direction, translateX) => {
    await render(<ToggleGroup value="high" onChange={() => {}} options={options} />, {
      wrapper: ({ children }) => (
        <AppThemeProvider direction={direction}>{children}</AppThemeProvider>
      ),
    });

    await fireEvent(screen.getByTestId('toggle-track'), 'layout', layout);

    expect(thumb().width).toBe(100);
    expect(thumb().transform).toEqual([{ translateX }]);
  });
});

describe('SegmentedToggle', () => {
  it('reports the pressed view', async () => {
    const onChange = jest.fn();
    await renderNative(
      <SegmentedToggle
        ariaLabel="Range"
        value="week"
        onChange={onChange}
        options={[
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
    );

    expect(button('Week')).toBeSelected();
    await fireEvent.press(button('Month'));
    expect(onChange).toHaveBeenCalledWith('month');
  });

  it('shows icons alone and keeps each label as the name', async () => {
    const onChange = jest.fn();
    await renderNative(
      <SegmentedToggle
        ariaLabel="View"
        value="timeline"
        onChange={onChange}
        options={[
          { value: 'timeline', label: 'Timeline', icon: 'git-commit-outline', iconOnly: true },
          { value: 'list', label: 'List', icon: 'list', iconOnly: true },
        ]}
      />
    );

    expect(screen.queryByText('List')).toBeNull();
    expect(button('Timeline')).toBeSelected();
    await fireEvent.press(button('List'));
    expect(onChange).toHaveBeenCalledWith('list');
  });
});

describe('MultiSelectChip', () => {
  const items = buildGroupedItems([
    { label: 'Rooms', items: [{ id: 'k', label: 'Kitchen' }] },
    { label: 'Empty', items: [] },
    { label: 'Outside', items: [{ id: 'g', label: 'Garden' }] },
  ]);

  it('builds headers and dividers, skipping empty groups', () => {
    expect(items.map(item => item.id)).toEqual(['header-0', 'k', 'divider-1', 'header-1', 'g']);
  });

  it('adds and removes ids while the sheet stays open', async () => {
    const onChange = jest.fn();
    await renderNative(
      <MultiSelectChip label="Where" items={items} selectedIds={['k']} onChange={onChange} />
    );

    await fireEvent.press(button('Where'));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Garden' }));
    expect(onChange).toHaveBeenLastCalledWith(['k', 'g']);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Kitchen' }));
    expect(onChange).toHaveBeenLastCalledWith([]);
    expect(screen.getByTestId('bottom-sheet')).toBeOnTheScreen();
  });
});

describe('IconPickerInput', () => {
  it('searches the icons and stores the chosen name', async () => {
    const onChange = jest.fn();
    await renderNative(
      <IconPickerInput
        label="Icon"
        value=""
        onChange={onChange}
        icons={{ Home: 'home', Pets: 'paw' }}
      />
    );

    expect(screen.getByText('Home')).toBeOnTheScreen();
    await fireEvent.press(button('Icon'));
    await fireEvent.changeText(screen.getByLabelText('Search'), 'pe');
    expect(screen.queryByRole('button', { name: 'Home' })).not.toBeOnTheScreen();
    await fireEvent.press(button('Pets'));
    expect(onChange).toHaveBeenCalledWith('Pets');
  });
});

describe('DateInput', () => {
  const renderDate = (props: Partial<DateInputProps>) =>
    renderNative(
      <DateInput
        label="Due"
        value="2026-03-15"
        onChange={() => {}}
        formatMonthName={monthName}
        formatWeekdayName={weekdayName}
        {...props}
      />
    );
  const weekdays = () => screen.getAllByTestId('weekday').map(node => node.props.children);

  it('shows the value and picks a day as the same kind of string', async () => {
    const onChange = jest.fn();
    await renderDate({ onChange });

    expect(screen.getByText('15/03/2026')).toBeOnTheScreen();
    await fireEvent.press(button('Due'));
    expect(button('15/03/2026')).toBeSelected();
    await fireEvent.press(button('Next month'));
    await fireEvent.press(button('01/04/2026'));
    expect(onChange).toHaveBeenCalledWith('2026-04-01');
  });

  it('blocks days outside the bounds', async () => {
    const onChange = jest.fn();
    await renderDate({ onChange, minDate: '2026-03-10', maxDate: '2026-03-20' });

    await fireEvent.press(button('Due'));
    expect(button('09/03/2026')).toBeDisabled();
    expect(button('21/03/2026')).toBeDisabled();
    expect(button('10/03/2026')).toBeEnabled();
    expect(button('20/03/2026')).toBeEnabled();
    expect(button('Previous month')).toBeDisabled();
    expect(button('Next month')).toBeDisabled();
  });

  it('starts weeks on Sunday unless told otherwise', async () => {
    const view = await renderDate({});
    await fireEvent.press(button('Due'));
    expect(weekdays()[0]).toBe('D0');
    await view.unmount();

    await renderDate({ weekStartsOn: 1 });
    await fireEvent.press(button('Due'));
    expect(weekdays()).toEqual(['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D0']);
  });

  it('reaches another year through the month and year grids', async () => {
    const onChange = jest.fn();
    await renderDate({ onChange });

    await fireEvent.press(button('Due'));
    await fireEvent.press(button('M3 2026'));
    await fireEvent.press(button('2026'));
    await fireEvent.press(button('2019'));
    await fireEvent.press(button('M2'));
    await fireEvent.press(button('28/02/2019'));
    expect(onChange).toHaveBeenCalledWith('2019-02-28');
    expect(screen.queryByRole('button', { name: '29/02/2019' })).not.toBeOnTheScreen();
  });

  it('picks the first day of a month', async () => {
    const onChange = jest.fn();
    await renderDate({ onChange, monthYearOnly: true });

    expect(screen.getByText('03/2026')).toBeOnTheScreen();
    await fireEvent.press(button('Due'));
    await fireEvent.press(button('M12'));
    expect(onChange).toHaveBeenCalledWith('2026-12-01');
  });

  it('can be emptied', async () => {
    const onChange = jest.fn();
    await renderDate({ onChange, clearLabel: 'Remove date' });

    await fireEvent.press(button('Due'));
    await fireEvent.press(button('Remove date'));
    expect(onChange).toHaveBeenCalledWith('');
  });
});

describe('MonthSelector', () => {
  it('steps over a year boundary and stops at the bounds', async () => {
    const onChange = jest.fn();
    await renderNative(
      <MonthSelector
        value="2026-01-31"
        onChange={onChange}
        minDate="2025-12-15"
        maxDate="2026-01-31"
        formatMonthName={monthName}
        formatLabel={value => `shown ${value}`}
      />
    );

    expect(screen.getByText('shown 2026-01-31')).toBeOnTheScreen();
    expect(button('Next month')).toBeDisabled();
    await fireEvent.press(button('Previous month'));
    expect(onChange).toHaveBeenLastCalledWith('2025-12-01');

    await fireEvent.press(button('Open calendar: shown 2026-01-31'));
    await fireEvent.press(button('M1'));
    expect(onChange).toHaveBeenLastCalledWith('2026-01-01');
  });
});

describe('DaySelector', () => {
  it('steps through local days and opens the calendar as a menu', async () => {
    const onChange = jest.fn();
    const measure = jest
      .spyOn(View.prototype as unknown as { measureInWindow: () => void }, 'measureInWindow')
      .mockImplementation(((cb: (x: number, y: number, w: number, h: number) => void) =>
        cb(20, 100, 160, 32)) as never);
    await renderNative(
      <DaySelector
        value="2026-03-01"
        onChange={onChange}
        formatMonthName={monthName}
        formatWeekdayName={weekdayName}
      />
    );

    expect(screen.getByText('01/03/2026')).toBeOnTheScreen();
    await fireEvent.press(button('Previous day'));
    expect(onChange).toHaveBeenLastCalledWith('2026-02-28');
    await fireEvent.press(button('Next day'));
    expect(onChange).toHaveBeenLastCalledWith('2026-03-02');

    await fireEvent.press(button('Open calendar: 01/03/2026'));
    expect(screen.queryByTestId('bottom-sheet')).not.toBeOnTheScreen();
    await fireEvent.press(button('27/03/2026'));
    expect(onChange).toHaveBeenLastCalledWith('2026-03-27');
    expect(screen.queryByText('27')).not.toBeOnTheScreen();
    measure.mockRestore();
  });
});

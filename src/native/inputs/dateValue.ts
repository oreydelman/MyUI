// Dates are 'YYYY-MM-DD' strings. They are built and read from local parts only: parsing the string
// with `new Date` or printing with `toISOString` works in UTC and shifts the day in most time zones.

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

/** Local midnight of a calendar day. `month` and `day` may overflow, as in `Date`. */
export const localDate = (year: number, month: number, day: number) => {
  const date = new Date(2000, 0, 1);

  // The `Date` constructor reads years below 100 as 19xx.
  date.setFullYear(year, month, day);

  return date;
};

export const toDateValue = (date: Date) =>
  `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** `null` for an empty, malformed or impossible date. */
export const parseDateValue = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const date = localDate(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

  return toDateValue(date) === value ? date : null;
};

export const todayValue = () => toDateValue(new Date());

/** An empty or invalid value counts from today. */
export const addDays = (value: string, amount: number) => {
  const date = parseDateValue(value) ?? new Date();

  return toDateValue(localDate(date.getFullYear(), date.getMonth(), date.getDate() + amount));
};

/** The first day of the month `amount` months away. */
export const addMonths = (value: string, amount: number) => {
  const date = parseDateValue(value) ?? new Date();

  return toDateValue(localDate(date.getFullYear(), date.getMonth() + amount, 1));
};

const monthKey = (value: string) => value.slice(0, 7);

export const isDayOutOfRange = (value: string, minDate?: string, maxDate?: string) =>
  Boolean((minDate && value < minDate) || (maxDate && value > maxDate));

export const isMonthOutOfRange = (value: string, minDate?: string, maxDate?: string) =>
  Boolean(
    (minDate && monthKey(value) < monthKey(minDate)) ||
    (maxDate && monthKey(value) > monthKey(maxDate))
  );

/** `DD/MM/YYYY`, or `''` when there is no date. */
export const formatDayValue = (value: string) =>
  parseDateValue(value) ? value.split('-').reverse().join('/') : '';

/** `MM/YYYY`, or `''` when there is no date. */
export const formatMonthValue = (value: string) => formatDayValue(value).slice(3);

const formatWithIntl = (options: Intl.DateTimeFormatOptions) => {
  let formatter: Intl.DateTimeFormat | undefined;

  return (date: Date) => {
    formatter ??= new Intl.DateTimeFormat(undefined, options);

    return formatter.format(date);
  };
};

export const defaultMonthName = formatWithIntl({ month: 'short' });
export const defaultWeekdayName = formatWithIntl({ weekday: 'narrow' });
const monthAndYear = formatWithIntl({ month: 'short', year: 'numeric' });

export const formatMonthAndYear = (value: string) =>
  monthAndYear(parseDateValue(value) ?? new Date());

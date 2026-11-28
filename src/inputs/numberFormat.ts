const decimalFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const integerFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

export const formatWithCommas = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const number = Number(value);

  return Number.isFinite(number) ? decimalFormatter.format(number) : String(value);
};

// Keeps digits, one leading minus and one decimal point, so "15000.50" isn't read as 1,500,050.
export const sanitizeDecimalInput = (raw: string): string => {
  const isNegative = raw.trim().startsWith('-');
  const cleaned = raw.replace(/[^\d.]/g, '');
  const [integerPart, ...decimalParts] = cleaned.split('.');
  const decimals = decimalParts.join('').slice(0, 2);
  const body = decimalParts.length > 0 ? `${integerPart}.${decimals}` : integerPart;

  return isNegative ? `-${body}` : body;
};

export const formatDraftWithCommas = (draft: string): string => {
  const isNegative = draft.startsWith('-');
  const [integerPart, decimalPart] = (isNegative ? draft.slice(1) : draft).split('.');
  const integer = integerPart ? integerFormatter.format(Number(integerPart)) : '';
  const body = decimalPart === undefined ? integer : `${integer || '0'}.${decimalPart}`;

  return isNegative ? `-${body}` : body;
};

export const parseDraftNumber = (draft: string): number | null => {
  if (['', '-', '.', '-.'].includes(draft)) {
    return null;
  }

  const number = Number(draft);

  return Number.isFinite(number) ? number : null;
};

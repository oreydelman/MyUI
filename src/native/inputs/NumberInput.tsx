import { type ComponentRef, forwardRef, useState } from 'react';
import type { TextInput } from 'react-native';

import {
  formatDraftWithCommas,
  formatWithCommas,
  parseDraftNumber,
  sanitizeDecimalInput,
} from '../../core/forms/numberFormat';
import { Input, type InputProps } from './Input';

export interface NumberInputProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange' | 'multiline'
> {
  /** `null` is an empty field. */
  value: number | null;
  onChange: (value: number | null) => void;
  /** Group thousands while typing. The value stays a number. */
  thousandSeparators?: boolean;
}

/**
 * A text field that holds a number with up to two decimals.
 *
 * @example
 * <NumberInput label="Amount" value={amount} onChange={setAmount} thousandSeparators />
 */
export const NumberInput = forwardRef<ComponentRef<typeof TextInput>, NumberInputProps>(
  ({ value, onChange, thousandSeparators = false, onChangeText, onBlur, ...props }, ref) => {
    // What is being typed, so "1." and "-" survive until they become a number.
    const [draft, setDraft] = useState<string | null>(null);

    const displayValue = () => {
      // A value changed from outside (a reset, a clamp) wins over the draft.
      if (draft !== null && parseDraftNumber(draft) === value) {
        return thousandSeparators ? formatDraftWithCommas(draft) : draft;
      }

      if (value === null) {
        return '';
      }

      return thousandSeparators ? formatWithCommas(value) : String(value);
    };

    return (
      <Input
        ref={ref}
        keyboardType="decimal-pad"
        {...props}
        value={displayValue()}
        onChangeText={text => {
          const sanitized = sanitizeDecimalInput(text);

          setDraft(sanitized);
          onChange(parseDraftNumber(sanitized));
          onChangeText?.(sanitized);
        }}
        onBlur={event => {
          setDraft(null);
          onBlur?.(event);
        }}
      />
    );
  }
);

NumberInput.displayName = 'NumberInput';

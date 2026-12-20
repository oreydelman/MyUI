import { forwardRef, type ForwardRefExoticComponent, type RefAttributes, useState } from 'react';
import type { TextInputInstance } from 'react-native';

import {
  formatDraftWithCommas,
  formatWithCommas,
  parseDraftNumber,
  sanitizeDecimalInput,
} from '../../core/forms/numberFormat';
import { canStep, stepNumber } from '../../core/forms/stepNumber';
import { Input, type InputProps } from './Input';
import { NumberStepper } from './NumberStepper';

export interface NumberInputProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange' | 'multiline'
> {
  /** `null` is an empty field. */
  value: number | null;
  onChange: (value: number | null) => void;
  /** Group thousands while typing. The value stays a number. */
  thousandSeparators?: boolean;
  /** Up and down arrows at the end, stepping by `step` within `min` and `max`. */
  stepper?: boolean;
  step?: number;
  min?: number;
  max?: number;
}

/**
 * A text field that holds a number with up to two decimals.
 *
 * @example
 * <NumberInput label="Amount" value={amount} onChange={setAmount} thousandSeparators />
 */
// Annotated so the published types keep React Native's public ref type.
export const NumberInput: ForwardRefExoticComponent<
  NumberInputProps & RefAttributes<TextInputInstance>
> = forwardRef<TextInputInstance, NumberInputProps>(
  (
    {
      value,
      onChange,
      thousandSeparators = false,
      stepper = true,
      step,
      min,
      max,
      endAdornment,
      onChangeText,
      onBlur,
      ...props
    },
    ref
  ) => {
    // What is being typed, so "1." and "-" survive until they become a number.
    const [draft, setDraft] = useState<string | null>(null);

    const stepBounds = { step, min, max };
    const showStepper = stepper && props.editable !== false;

    const stepValue = (direction: 1 | -1) => {
      setDraft(null);
      onChange(stepNumber(value, direction, stepBounds));
    };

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
        endAdornment={
          showStepper ? (
            <>
              {endAdornment}
              <NumberStepper
                onStep={stepValue}
                canIncrease={canStep(value, 1, stepBounds)}
                canDecrease={canStep(value, -1, stepBounds)}
              />
            </>
          ) : (
            endAdornment
          )
        }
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

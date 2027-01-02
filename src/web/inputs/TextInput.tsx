import type { SelectProps } from '@mui/material/Select';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import {
  type ChangeEvent,
  forwardRef,
  type ReactNode,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { type RegisterOptions, useController } from 'react-hook-form';

import {
  formatDraftWithCommas,
  formatWithCommas,
  parseDraftNumber,
  sanitizeDecimalInput,
} from '../../core/forms/numberFormat';
import { canStep, stepNumber } from '../../core/forms/stepNumber';
import { useFieldRules } from '../../core/forms/useFieldRules';
import { useLabels } from '../../core/labels/MyUIProvider';
import { Column } from '../layout/Column';
import { NumberStepper } from './NumberStepper';
import { useSelectBackLayer } from './useSelectBackLayer';

export type TextInputProps = Omit<TextFieldProps, 'name' | 'required' | 'label' | 'inputRef'> & {
  /** Field path in the surrounding react-hook-form form. */
  name: string;
  label?: string;
  /** `true` uses the `required` label; a string is used as the message. */
  required?: boolean | string;
  /** For `type="number"`. */
  min?: number;
  max?: number;
  /** For text. */
  minLength?: number;
  maxLength?: number;
  /** Extra react-hook-form rules. Don't combine with a schema resolver. */
  rules?: RegisterOptions;
  /** For `type="number"`: group thousands while typing. The form value stays a number. */
  thousandSeparators?: boolean;
  /** For `type="number"`: up and down arrows at the end. Steps by `slotProps.htmlInput.step`, or 1. */
  stepper?: boolean;
};

/**
 * The text field of every form: filled, full width, wired to react-hook-form. Number fields store
 * numbers (`null` when empty).
 *
 * @example
 * <TextInput name="title" label="Title" required maxLength={80} />
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      name,
      label = '',
      required,
      min,
      max,
      minLength,
      maxLength,
      rules,
      thousandSeparators = false,
      stepper = true,
      type,
      fullWidth = true,
      helperText,
      error,
      slotProps,
      onChange,
      onBlur,
      ...props
    },
    ref
  ) => {
    const labels = useLabels();
    const fieldRules = useFieldRules({
      label,
      type,
      required,
      min,
      max,
      minLength,
      maxLength,
      rules,
    });
    const { field, fieldState } = useController({ name, rules: fieldRules });
    const [draft, setDraft] = useState<string | null>(null);
    const selectSlotProps = slotProps?.select as SelectProps | undefined;
    const selectOpenProps = useSelectBackLayer(selectSlotProps);
    const inputRef = useRef<HTMLInputElement | null>(null);

    useImperativeHandle(ref, () => inputRef.current!, []);

    const isGrouped = type === 'number' && thousandSeparators;
    const errorMessage = fieldState.error?.message
      ? labels.fieldError(fieldState.error.message, label)
      : undefined;

    const changeValue = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const raw = event.target.value;

      if (isGrouped) {
        const sanitized = sanitizeDecimalInput(raw);

        setDraft(sanitized);
        field.onChange(parseDraftNumber(sanitized));
      } else if (type === 'number') {
        field.onChange(raw === '' ? null : Number(raw));
      } else if (type === 'date') {
        field.onChange(raw === '' ? undefined : raw);
      } else {
        field.onChange(event);
      }

      onChange?.(event);
    };

    const htmlInputProps = slotProps?.htmlInput as { step?: number | string } | undefined;
    const stepBounds = { min, max, step: Number(htmlInputProps?.step) || 1 };
    const currentNumber = typeof field.value === 'number' ? field.value : null;
    const showStepper = type === 'number' && stepper && !props.disabled;

    const stepValue = (direction: 1 | -1) => {
      setDraft(null);
      field.onChange(stepNumber(currentNumber, direction, stepBounds));
    };

    const inputSlotProps = slotProps?.input as { endAdornment?: ReactNode } | undefined;
    const endAdornment = showStepper ? (
      <>
        {inputSlotProps?.endAdornment}
        <NumberStepper
          onStep={stepValue}
          canIncrease={canStep(currentNumber, 1, stepBounds)}
          canDecrease={canStep(currentNumber, -1, stepBounds)}
        />
      </>
    ) : (
      inputSlotProps?.endAdornment
    );

    const displayValue = () => {
      if (!isGrouped) {
        return field.value ?? '';
      }

      return draft === null ? formatWithCommas(field.value) : formatDraftWithCommas(draft);
    };

    return (
      // In a row, a full-width field keeps at least half the row, as in Lyra's forms.
      <Column spacing={0.5} sx={{ minWidth: fullWidth ? 0.5 : undefined }}>
        <TextField
          variant="filled"
          {...props}
          name={field.name}
          label={label}
          type={isGrouped ? 'text' : type}
          value={displayValue()}
          onChange={changeValue}
          onBlur={event => {
            setDraft(null);
            field.onBlur();
            onBlur?.(event);
          }}
          inputRef={(element: HTMLInputElement | null) => {
            inputRef.current = element;
            // Lets react-hook-form focus the first invalid field.
            field.ref(element);
          }}
          fullWidth={fullWidth}
          error={Boolean(errorMessage) || error}
          helperText={errorMessage ?? helperText}
          slotProps={{
            ...slotProps,
            ...(props.select && { select: { ...selectSlotProps, ...selectOpenProps } }),
            input: { ...inputSlotProps, endAdornment },
            htmlInput: {
              ...(isGrouped && { inputMode: 'decimal' }),
              ...(type === 'number' && { min, max }),
              ...slotProps?.htmlInput,
            },
          }}
        />
      </Column>
    );
  }
);

TextInput.displayName = 'TextInput';

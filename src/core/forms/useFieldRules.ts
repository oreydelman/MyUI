import type { RegisterOptions } from 'react-hook-form';

import { useLabels } from '../labels/MyUIProvider';

interface FieldRulesParams {
  label: string;
  type?: string;
  required?: boolean | string;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  rules?: RegisterOptions;
}

/** Turns the shorthand validation props into react-hook-form rules with translated messages. */
export const useFieldRules = ({
  label,
  type,
  required,
  min,
  max,
  minLength,
  maxLength,
  rules,
}: FieldRulesParams): RegisterOptions => {
  const labels = useLabels();
  const isNumber = type === 'number';
  const result: RegisterOptions = {};

  if (required) {
    result.required = typeof required === 'string' ? required : labels.required(label);
  }

  if (isNumber && min !== undefined) {
    result.min = { value: min, message: labels.minValue(label, min) };
  }

  if (isNumber && max !== undefined) {
    result.max = { value: max, message: labels.maxValue(label, max) };
  }

  if (!isNumber && minLength !== undefined) {
    result.minLength = { value: minLength, message: labels.minLength(label, minLength) };
  }

  if (!isNumber && maxLength !== undefined) {
    result.maxLength = { value: maxLength, message: labels.maxLength(label, maxLength) };
  }

  return { ...result, ...rules } as RegisterOptions;
};

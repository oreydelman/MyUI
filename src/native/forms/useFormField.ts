import { type ForwardedRef, type RefCallback, useCallback } from 'react';
import { type RegisterOptions, useController } from 'react-hook-form';

import { useFieldRules } from '../../core/forms/useFieldRules';
import { useLabels } from '../../core/labels/MyUIProvider';

/** The props that connect a field to the surrounding form. */
export interface FormFieldProps {
  /** Field path in the surrounding react-hook-form form. */
  name: string;
  /** `true` uses the `required` label; a string is used as the message. */
  required?: boolean | string;
  /** Extra react-hook-form rules. Don't combine with a schema resolver. */
  rules?: RegisterOptions;
}

type FormFieldParams = Parameters<typeof useFieldRules>[0] & { name: string };

/**
 * Registers a field with its rules, turns its error into what the inputs take, and gives the
 * element both to react-hook-form (to focus the first invalid field) and to the caller.
 */
export const useFormField = <TElement>(
  { name, ...params }: FormFieldParams,
  ref: ForwardedRef<TElement>
) => {
  const labels = useLabels();
  const rules = useFieldRules(params);
  const { field, fieldState } = useController({ name, rules });
  const { ref: fieldRef } = field;
  const message = fieldState.error?.message;
  const error = message ? labels.fieldError(message, params.label) : Boolean(fieldState.error);

  const elementRef: RefCallback<TElement> = useCallback(
    (element: TElement | null) => {
      fieldRef(element);

      if (typeof ref === 'function') {
        ref(element);
      } else if (ref) {
        ref.current = element;
      }
    },
    [fieldRef, ref]
  );

  return { field, error, ref: elementRef };
};

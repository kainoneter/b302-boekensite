import { useRef, useState, type FormHTMLAttributes } from 'react';
import { apiFieldErrors } from '../forms/api-errors';
import { validate, type FieldErrors, type Rules } from '../forms/validate';

type Options = {
  rules: Rules;
  onSubmit: (data: FormData) => Promise<void>;
  onError?: (error: unknown) => string;
};

function focusError(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

export function useForm({ rules, onSubmit, onError }: Options) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);

  const formProps: FormHTMLAttributes<HTMLFormElement> = {
    noValidate: true,
    onSubmit: async (event) => {
      event.preventDefault();
      if (submitting.current) return;
      const form = event.currentTarget;
      const data = new FormData(form);
      const nextErrors = validate(data, rules);
      setErrors(nextErrors);
      setError('');
      if (Object.keys(nextErrors).length) {
        focusError(form);
        return;
      }
      submitting.current = true;
      setIsSubmitting(true);
      try {
        await onSubmit(data);
      } catch (cause) {
        const fieldErrors = apiFieldErrors(cause);
        if (fieldErrors) {
          setErrors(fieldErrors);
          focusError(form);
        } else {
          setError(onError?.(cause) ?? 'Opslaan is mislukt. Probeer het opnieuw.');
        }
      } finally {
        submitting.current = false;
        setIsSubmitting(false);
      }
    },
    onBlur: (event) => {
      const target = event.target;
      if (!('name' in target) || typeof target.name !== 'string' || !rules[target.name]) return;
      const name = target.name;
      const nextErrors = validate(new FormData(event.currentTarget), rules);
      setErrors((current) => ({ ...current, [name]: nextErrors[name] ?? '' }));
    },
    onChange: (event) => {
      const target = event.target;
      if (!('name' in target) || typeof target.name !== 'string') return;
      const name = target.name;
      const nextErrors = validate(new FormData(event.currentTarget), rules);
      // Revalidate visible errors, including rules that depend on another field.
      setErrors((current) => Object.fromEntries(Object.entries(current).map(([field, message]) =>
        [field, rules[field] && message ? nextErrors[field] ?? '' : field === name ? '' : message])));
      setError('');
    },
  };

  return { formProps, errors, error, isSubmitting };
}

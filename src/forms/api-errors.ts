import { isAxiosError } from 'axios';
import type { FieldErrors } from './validate';

export function apiFieldErrors(error: unknown): FieldErrors | null {
  if (!isAxiosError(error) || error.response?.status !== 422) return null;
  const errors: unknown = error.response.data?.errors;
  if (!errors || typeof errors !== 'object') return null;
  const fields: FieldErrors = {};
  for (const [key, value] of Object.entries(errors)) {
    const message = Array.isArray(value) ? value.find((item) => typeof item === 'string') : value;
    if (typeof message === 'string') fields[key.split('.')[0]] ??= message;
  }
  return Object.keys(fields).length ? fields : null;
}

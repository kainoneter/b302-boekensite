import type { Rule } from './validate';

export const required = (message = 'Vul dit veld in.'): Rule =>
  (values) => values.some((value) => typeof value === 'string' ? value.trim().length > 0 : value.size > 0)
    ? undefined : message;

export const email = (message = 'Vul een geldig e-mailadres in.'): Rule =>
  ([value]) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim()) ? undefined : message;

export const year = (message = 'Vul een jaartal in, bijv. 1947.'): Rule =>
  ([value]) => !value || /^[0-9]{4}$/.test(String(value).trim()) ? undefined : message;

export const max = (limit: number | (() => number), message: string): Rule =>
  ([value]) => !value || Number(value) <= (typeof limit === 'function' ? limit() : limit) ? undefined : message;

export const minItems = (minimum: number, message: string): Rule =>
  (values) => values.filter((value) => typeof value !== 'string' || value.trim()).length >= minimum ? undefined : message;

export type FieldErrors = Record<string, string>;
export type Rule = (values: FormDataEntryValue[], data: FormData) => string | undefined;
export type Rules = Record<string, readonly Rule[]>;

export function validate(data: FormData, rules: Rules): FieldErrors {
  const errors: FieldErrors = {};
  for (const [name, checks] of Object.entries(rules)) {
    for (const check of checks) {
      const error = check(data.getAll(name), data);
      if (error) {
        errors[name] = error;
        break;
      }
    }
  }
  return errors;
}

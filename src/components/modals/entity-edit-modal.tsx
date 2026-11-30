import { useForm } from '../../hooks/use-form';
import type { FieldErrors, Rules } from '../../forms/validate';
import { AdminOnlyError } from '../../api/permissions';
import { useId, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '../../auth/context';
import { useToast } from '../../toast/context';
import type { EntityType } from '../../config/entities';
import { Button } from '../buttons/button';
import { EditModal } from './edit-modal';

export function EntityEditModal({ type, title, creating = false, rules, children, onClose, onSave }: {
  creating?: boolean;
  rules: Rules;
  type: EntityType;
  title: string;
  children: (errors: FieldErrors) => ReactNode;
  
  onClose: () => void;
  onSave: (data: FormData, token?: string | null) => Promise<void>;
}) {
  const auth = useAuth();
  const toast = useToast();
  const formId = useId();
  const { formProps, errors, error, isSubmitting: saving } = useForm({
    rules,
    onSubmit: async (data) => {
      await onSave(data, auth?.token);
      toast.success(creating ? 'Toegevoegd aan de collectie.' : 'Wijzigingen opgeslagen.');
      onClose();
    },
    onError: (error) => error instanceof AdminOnlyError ? error.message : 'Opslaan is mislukt. Probeer het opnieuw.',
  });

  return (
    <EditModal type={type} title={title} onClose={onClose} busy={saving} footer={<>
      <Button variant="ghost" disabled={saving} onClick={onClose}>Annuleren</Button>
      <Button type="submit" form={formId} icon={Check} disabled={saving}>{saving ? 'Opslaan...' : creating ? 'Toevoegen' : 'Opslaan'}</Button>
    </>}>
      <form id={formId} {...formProps}>
        <fieldset disabled={saving} className="grid min-w-0 gap-5">
          {children(errors)}
        </fieldset>
        {error && <p role="alert" className="mt-4 text-sm text-coral">{error}</p>}
      </form>
    </EditModal>
  );
}

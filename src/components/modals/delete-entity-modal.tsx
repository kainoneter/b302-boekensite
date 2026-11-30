import { AdminOnlyError } from '../../api/permissions';
import { useRef, useState } from 'react';
import { useAuth } from '../../auth/context';
import { useToast } from '../../toast/context';
import { DeleteConfirmModal } from './delete-confirm-modal';

export function DeleteEntityModal({ item, onClose, onDeleted, onDelete }: {
  item: { id: number | string; name: string };
  onClose: () => void;
  onDeleted: () => void;
  onDelete: (id: number | string, token?: string | null) => Promise<void>;
}) {
  const auth = useAuth();
  const toast = useToast();
  const pending = useRef(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    if (pending.current) return;

    pending.current = true;
    setDeleting(true);
    setError('');
    try {
      await onDelete(item.id, auth?.token);
      onDeleted();
      toast.success('Verwijderd.', item.name);
      onClose();
    } catch (error) {
      setError(error instanceof AdminOnlyError ? error.message : 'Verwijderen is mislukt. Mogelijk is dit item nog gekoppeld aan andere gegevens.');
      setDeleting(false);
    } finally {
      pending.current = false;
    }
  }

  return <DeleteConfirmModal itemName={item.name} isDeleting={deleting} error={error}
    onClose={onClose} onConfirm={() => { void confirm(); }} />;
}

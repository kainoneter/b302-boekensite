import { Button } from '../buttons/button';
import { EditModal } from './edit-modal';

type BooksModalProps = {
  onClose: () => void;
};

export function BooksModal({ onClose }: BooksModalProps) {
  return (
    <EditModal
      title="Boek bewerken"
      onClose={onClose}
      footer={<Button variant="ghost" onClick={onClose}>Annuleren</Button>}
    >
      <p className="text-ink-soft">
        De boekenmodal werkt! Hier kun je straks je boekformulier toevoegen.
      </p>
    </EditModal>
  );
}

import { useEffect, useId, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '../buttons/button';

type DeleteConfirmModalProps = {
  itemName: string;
  isDeleting?: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmModal({
  itemName,
  isDeleting = false,
  error,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={isDeleting}
      onCancel={(event) => {
        event.preventDefault();
        if (!isDeleting) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl border-2 border-ink bg-surface p-6 text-center text-ink shadow-hard backdrop:bg-ink/60 sm:p-8"
    >
      <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full border-2 border-ink bg-coral">
        <Trash2 aria-hidden="true" />
      </div>
      <h2 id={titleId} className="mb-4 font-display text-3xl">Weet je het zeker?</h2>
      <p id={descriptionId} className="text-ink-soft">
        ‘{itemName}’ wordt permanent verwijderd. Dit kun je niet ongedaan maken.
      </p>
      {error && <p role="alert" className="mt-4 text-coral">{error}</p>}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="ghost" autoFocus disabled={isDeleting} onClick={onClose}>
            Nee, toch niet
          </Button>
          <Button
            variant="danger"
            icon={Trash2}
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? 'Verwijderen...' : 'Ja, verwijder'}
          </Button>
      </div>
    </dialog>
  );
}

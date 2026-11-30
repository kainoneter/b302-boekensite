import { Badge } from '../badge';
import { entities, type EntityType } from '../../config/entities';
import { useEffect, useId, useRef, type ReactNode } from 'react';

type EditModalProps = {
  title: string;
  type: EntityType;
  busy?: boolean;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
};

export function EditModal({ title, type, busy, children, footer, onClose }: EditModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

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
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-x-hidden overflow-y-auto rounded-xl border-2 border-ink bg-surface p-6 text-ink shadow-hard backdrop:bg-ink/60 sm:p-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className={`${entities[type].background} absolute -top-10 -right-10 size-20 rotate-45 border-b-2 border-ink`} />
      </div>
      <header className="relative mb-6">
        <Badge type={type} />
        <h2 id={titleId} className="mt-3 font-display text-4xl">{title}</h2>
      </header>
      {children}
      {footer && <footer className="mt-6 flex flex-wrap justify-end gap-3">{footer}</footer>}
    </dialog>
  );
}

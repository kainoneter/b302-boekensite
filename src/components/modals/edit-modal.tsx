import { useEffect, useId, useRef, type ReactNode } from 'react';

type EditModalProps = {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
};

export function EditModal({ title, children, footer, onClose }: EditModalProps) {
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
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border-2 border-ink bg-surface p-6 text-ink shadow-hard backdrop:bg-ink/60 sm:p-8"
    >
      <header className="mb-6 flex items-start justify-between gap-4">
        <h2 id={titleId} className="font-display text-3xl">{title}</h2>
      </header>
      {children}
      {footer && <footer className="mt-6 flex flex-wrap justify-end gap-3">{footer}</footer>}
    </dialog>
  );
}

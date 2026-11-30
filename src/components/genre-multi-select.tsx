import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, CircleAlert } from 'lucide-react';
import type { Genre } from '../types/genre';

type GenreMultiSelectProps = {
  genres: Genre[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  error?: string;
};

export function GenreMultiSelect({ genres, selectedIds, onChange, disabled, error }: GenreMultiSelectProps) {
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: 192 });

  useEffect(() => {
    if (!open) return;
    const close = () => popoverRef.current?.hidePopover();
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && popoverRef.current?.contains(event.target)) return;
      close();
    };
    window.addEventListener('resize', close);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  function positionDropdown() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const upwards = below < 192 && above > below;
    const maxHeight = Math.min(192, Math.max(0, upwards ? above : below));
    setPosition({ left: rect.left, width: rect.width, maxHeight,
      top: upwards ? rect.top - maxHeight - 4 : rect.bottom + 4 });
  }

  return (
    <div className="grid min-w-0 gap-1">
      <label htmlFor={`${id}-trigger`} className="font-mono text-xs uppercase">Genres</label>
      <button ref={triggerRef} id={`${id}-trigger`} name="genre_ids" type="button" popoverTarget={id}
        disabled={disabled} aria-invalid={Boolean(error)}
        style={error ? { borderColor: 'var(--color-coral)', backgroundColor: 'var(--color-coral-soft)' } : undefined}
        aria-expanded={open} aria-controls={id} aria-describedby={`${id}-help`}
        onClick={positionDropdown}
        className="flex w-full items-center justify-between gap-2 rounded-xl border-2 border-ink bg-transparent px-4 py-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-cobalt disabled:opacity-50">
        <span>{selectedIds.length ? `${selectedIds.length} geselecteerd` : 'Kies genres'}</span>
        <ChevronDown aria-hidden="true" className={open ? 'rotate-180' : ''} />
      </button>
      <div ref={popoverRef} id={id} popover="auto" role="group" aria-label="Genres"
        onToggle={(event) => setOpen(event.newState === 'open')}
        style={position}
        className="fixed m-0 box-border overflow-y-auto rounded-xl border-2 border-ink bg-surface p-2 text-ink shadow-hard-sm">
        {genres.map((genre) => (
          <label key={genre.id} className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-mint-soft">
            <input type="checkbox" name="genre_ids" value={genre.id} disabled={disabled}
              checked={selectedIds.includes(String(genre.id))}
              onChange={(event) => onChange(event.target.checked
                ? [...selectedIds, String(genre.id)]
                : selectedIds.filter((value) => value !== String(genre.id)))}
              className="size-4 accent-cobalt" />
            {genre.name}
          </label>
        ))}
        {genres.length === 0 && <p className="px-2 py-2 text-sm text-ink-soft">Er zijn nog geen genres.</p>}
      </div>
      <p id={`${id}-help`} className={`flex items-center gap-1 text-sm ${error ? 'text-coral' : 'text-ink-soft'}`}>
        {error && <CircleAlert aria-hidden="true" />}{error || 'Je kunt meerdere genres aanvinken.'}
      </p>
    </div>
  );
}

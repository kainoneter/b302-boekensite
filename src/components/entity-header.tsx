import { useId } from 'react';
import { Plus } from 'lucide-react';
import { entities, type EntityType } from '../config/entities';
import { Button } from './buttons/button';

const labels = {
  book: { placeholder: 'Zoek op titel...', action: 'Nieuw boek', rotation: 'rotate-12' },
  author: { placeholder: 'Zoek een auteur...', action: 'Nieuwe auteur', rotation: '-rotate-12' },
  genre: { placeholder: 'Zoek een genre...', action: 'Nieuw genre', rotation: '-rotate-12' },
};

export function EntityHeader({ type, count, query, onQueryChange, onAdd }: {
  type: EntityType;
  count?: number;
  query: string;
  onQueryChange: (value: string) => void;
  onAdd?: () => void;
}) {
  const id = useId();
  const entity = entities[type];
  const Icon = entity.icon;
  const label = labels[type];

  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div>
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
          Collectie · {count ?? '…'} {entity.label}
        </p>
        <h1 className="flex items-center gap-5 font-display text-5xl leading-none sm:text-[64px]">
          <span>Alle <em>{entity.label.toLowerCase()}</em></span>
          <Icon aria-hidden="true" className={`size-12! stroke-[1.5]! sm:size-14! ${entity.fill} ${label.rotation}`} />
        </h1>
      </div>
      <div className="flex w-full flex-wrap items-center gap-4 pb-1 sm:w-auto">
        <label htmlFor={id} className="sr-only">{label.placeholder.replace('...', '')}</label>
        <input id={id} type="search" value={query} onChange={(event) => onQueryChange(event.target.value)}
          placeholder={label.placeholder}
          className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-surface px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt sm:w-64" />
        {onAdd && <Button icon={Plus} onClick={onAdd} className="whitespace-nowrap text-sm">{label.action}</Button>}
      </div>
    </header>
  );
}

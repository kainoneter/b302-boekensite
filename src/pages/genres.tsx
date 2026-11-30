import { EntityHeader } from '../components/entity-header';
import { useAuth } from '../auth/context';
import { DeleteEntityModal } from '../components/modals/delete-entity-modal';
import { GenresModal } from '../components/modals/genres-modal';
import { useEffect, useState } from 'react';
import { EntityCard } from '../components/entity-card';
import { Button } from '../components/buttons/button';
import { getGenres, deleteGenre } from '../services/genres';
import type { Genre } from '../types/genre';

type GenreState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; items: Genre[] };

export function GenresPage() {
  const [state, setState] = useState<GenreState>({ status: 'loading' });
  const [removing, setRemoving] = useState<Genre | null>(null);
  const [editing, setEditing] = useState<Genre | null>(null);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);
  const isAdmin = Boolean(useAuth()?.token);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const items = await getGenres(controller.signal);
        if (!controller.signal.aborted) setState({ status: 'success', items });
      } catch {
        if (!controller.signal.aborted) setState({ status: 'error' });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-10" aria-busy={state.status === 'loading'}>
      <EntityHeader type="genre" count={state.status === 'success' ? state.items.length : undefined}
        query={query} onQueryChange={setQuery} onAdd={isAdmin ? () => setAdding(true) : undefined} />
      {state.status === 'loading' && <p role="status">Genres laden...</p>}
      {state.status === 'error' && (
        <div role="alert" className="flex flex-wrap items-center gap-4">
          <p>De genres konden niet worden geladen.</p>
          <Button onClick={() => {
            setState({ status: 'loading' });
            setAttempt((current) => current + 1);
          }}>Opnieuw proberen</Button>
        </div>
      )}
      {state.status === 'success' && state.items.length > 0 && !state.items.some((item) => item.name.toLocaleLowerCase('nl').includes(query.trim().toLocaleLowerCase('nl'))) && <p role="status">Geen resultaten gevonden. Probeer een andere zoekterm.</p>}
      {state.status === 'success' && (
        state.items.length === 0 ? (
          <p>Er zijn nog geen genres.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.items.filter((item) => item.name.toLocaleLowerCase('nl').includes(query.trim().toLocaleLowerCase('nl'))).map((item) => (
              <li key={item.id}>
                <EntityCard
                  type="genre"
                  onEdit={isAdmin ? () => setEditing(item) : undefined}
                  onDelete={isAdmin ? () => setRemoving(item) : undefined}
                  title={item.name}
                  meta={''}
                />
              </li>
            ))}
          </ul>
        )
      )}
      {isAdmin && adding && <GenresModal onClose={() => setAdding(false)} onSaved={(created) => {
        setState((current) => current.status === 'success'
          ? { ...current, items: [...current.items, created] }
          : { status: 'success', items: [created] });
      }} />}
      {isAdmin && editing && <GenresModal key={editing.id} item={editing} onClose={() => setEditing(null)} onSaved={(updated) => {
        setState((current) => current.status === 'success'
          ? { ...current, items: current.items.map((item) => item.id === updated.id ? updated : item) }
          : current);
      }} />}
      {isAdmin && removing && <DeleteEntityModal item={removing} onDelete={deleteGenre}
        onClose={() => setRemoving(null)} onDeleted={() => {
          setState((current) => current.status === 'success'
            ? { ...current, items: current.items.filter((item) => item.id !== removing.id) }
            : current);
        }} />}
    </section>
  );
}

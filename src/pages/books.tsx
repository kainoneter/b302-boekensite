import { EntityHeader } from '../components/entity-header';
import { DeleteEntityModal } from '../components/modals/delete-entity-modal';
import { BooksModal } from '../components/modals/books-modal';
import { useEffect, useState } from 'react';
import { EntityCard } from '../components/entity-card';
import { Button } from '../components/buttons/button';
import { getBooks, deleteBook } from '../services/books';
import type { Book } from '../types/book';

type BookState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'success'; items: Book[] };

export function BooksPage() {
  const [state, setState] = useState<BookState>({ status: 'loading' });
  const [removing, setRemoving] = useState<Book | null>(null);
  const [editing, setEditing] = useState<Book | null>(null);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const items = await getBooks(controller.signal);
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
      <EntityHeader type="book" count={state.status === 'success' ? state.items.length : undefined}
        query={query} onQueryChange={setQuery} onAdd={() => setAdding(true)} />
      {state.status === 'loading' && <p role="status">Boeken laden...</p>}
      {state.status === 'error' && (
        <div role="alert" className="flex flex-wrap items-center gap-4">
          <p>De boeken konden niet worden geladen.</p>
          <Button onClick={() => {
            setState({ status: 'loading' });
            setAttempt((current) => current + 1);
          }}>Opnieuw proberen</Button>
        </div>
      )}
      {state.status === 'success' && state.items.length > 0 && !state.items.some((item) => item.name.toLocaleLowerCase('nl').includes(query.trim().toLocaleLowerCase('nl'))) && <p role="status">Geen resultaten gevonden. Probeer een andere zoekterm.</p>}
      {state.status === 'success' && (
        state.items.length === 0 ? (
          <p>Er zijn nog geen boeken.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {state.items.filter((item) => item.name.toLocaleLowerCase('nl').includes(query.trim().toLocaleLowerCase('nl'))).map((item) => (
              <li key={item.id}>
                <EntityCard
                  type="book"
                  onEdit={() => setEditing(item)}
                  onDelete={() => setRemoving(item)}
                  title={item.name}
                  meta={[item.author?.name, item.year].filter(Boolean).join(' · ')}
                  genres={(item.genres ?? (item.genre ? [item.genre] : [])).map((genre) => genre.name).join(' · ')}
                />
              </li>
            ))}
          </ul>
        )
      )}
      {adding && <BooksModal onClose={() => setAdding(false)} onSaved={(created) => {
        setState((current) => current.status === 'success'
          ? { ...current, items: [...current.items, created] }
          : { status: 'success', items: [created] });
      }} />}
      {editing && <BooksModal key={editing.id} item={editing} onClose={() => setEditing(null)} onSaved={(updated) => {
        setState((current) => current.status === 'success'
          ? { ...current, items: current.items.map((item) => item.id === updated.id ? updated : item) }
          : current);
      }} />}
      {removing && <DeleteEntityModal item={removing} onDelete={deleteBook}
        onClose={() => setRemoving(null)} onDeleted={() => {
          setState((current) => current.status === 'success'
            ? { ...current, items: current.items.filter((item) => item.id !== removing.id) }
            : current);
        }} />}
    </section>
  );
}

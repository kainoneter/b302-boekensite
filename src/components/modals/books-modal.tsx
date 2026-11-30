import { required, year as validYear, minItems } from '../../forms/rules';
import type { Rules } from '../../forms/validate';
import { CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getAuthors } from '../../services/authors';
import { getGenres } from '../../services/genres';
import { createBook, updateBook } from '../../services/books';
import type { Book } from '../../types/book';
import type { Author } from '../../types/author';
import type { Genre } from '../../types/genre';
import { GenreMultiSelect } from '../genre-multi-select';
import { Input } from '../input';
import { Button } from '../buttons/button';
import { EntityEditModal } from './entity-edit-modal';

const rules: Rules = {
  name: [required('Vul een titel in.')],
  year: [required('Vul een jaar in.'), validYear()],
  author_id: [required('Kies een auteur.')],
  genre_ids: [minItems(1, 'Kies minimaal één genre.')],
};

export function BooksModal({ item, onClose, onSaved }: {
  item?: Book;
  onClose: () => void;
  onSaved: (item: Book) => void;
}) {
  const [options, setOptions] = useState<{ authors: Author[]; genres: Genre[] } | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [year, setYear] = useState(String(item?.year ?? ''));
  const [selectedGenreIds, setSelectedGenreIds] = useState<string[]>(() =>
    item?.genres?.map((genre) => String(genre.id))
      ?? (item?.genre_id != null ? [String(item?.genre_id)] : item?.genre?.id != null ? [String(item?.genre.id)] : []),
  );

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getAuthors(controller.signal), getGenres(controller.signal)])
      .then(([authors, genres]) => {
        if (!controller.signal.aborted) setOptions({ authors, genres });
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  const selectClass = 'w-full rounded-xl border-2 border-ink bg-transparent px-4 py-3 font-sans text-sm focus:border-cobalt focus:outline-2 focus:outline-cobalt disabled:opacity-50';

  return (
    <EntityEditModal rules={rules} type="book" title={item ? 'Boek bewerken' : 'Boek toevoegen'} creating={!item} onClose={onClose} onSave={async (data, token) => {
      if (!options) throw new Error('Keuzelijsten zijn nog niet geladen.');
      const authorId = String(data.get('author_id'));
      const genreIds = data.getAll('genre_ids').map(String);
      const payload = {
        name: String(data.get('name')).trim(), year: Number(data.get('year')),
        author_id: authorId, genre_ids: genreIds,
      };
      const updated = await (item ? updateBook(item.id, payload, token) : createBook(payload, token));
      onSaved({ ...updated, author: options.authors.find((author) => String(author.id) === authorId) ?? updated.author,
        genres: updated.genres ?? options.genres.filter((genre) => genreIds.includes(String(genre.id))) });
    }}>{(errors) => <>
      <Input id="book-title" name="name" label="Titel" error={errors.name} defaultValue={item?.name ?? ''} autoFocus required pattern=".*\S.*" helper="Zoals op de kaft." />
      {!options && !error && <p role="status" className="text-sm text-ink-soft">Auteurs en genres laden...</p>}
      {error && <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-coral">
        <p>Auteurs en genres konden niet worden geladen.</p>
        <Button variant="ghost" onClick={() => { setError(false); setAttempt((value) => value + 1); }}>Opnieuw proberen</Button>
      </div>}
      <div className="grid gap-1">
        <label htmlFor="book-author" className="font-mono text-xs uppercase">Auteur</label>
        <select key={options ? 'authors-loaded' : 'authors-loading'} id="book-author" name="author_id" required disabled={!options} className={selectClass}
          defaultValue={String(item?.author_id ?? item?.author?.id ?? options?.authors.find((author) => author.name === item?.author?.name)?.id ?? '')} aria-invalid={Boolean(errors.author_id)} aria-describedby="book-author-help"
          style={errors.author_id ? { borderColor: 'var(--color-coral)', backgroundColor: 'var(--color-coral-soft)' } : undefined}>
          <option value="" disabled>Kies een auteur</option>
          {options?.authors.map((author) => <option key={author.id} value={author.id}>{author.name}</option>)}
        </select>
        <p id="book-author-help" className={`flex items-center gap-1 text-sm ${errors.author_id ? 'text-coral' : 'text-ink-soft'}`}>
          {errors.author_id && <CircleAlert aria-hidden="true" />}{errors.author_id || 'Kies uit de bestaande auteurs.'}
        </p>
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <GenreMultiSelect genres={options?.genres ?? []} selectedIds={selectedGenreIds}
          onChange={setSelectedGenreIds} disabled={!options} error={errors.genre_ids || errors.genres} />
        <Input id="book-year" name="year" label="Jaar" inputMode="numeric" pattern="[0-9]{4}" required value={year}
          onChange={(event) => setYear(event.target.value)} error={errors.year} />
      </div>
    </>}</EntityEditModal>
  );
}

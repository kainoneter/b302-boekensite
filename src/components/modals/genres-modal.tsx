import { required } from '../../forms/rules';
import type { Rules } from '../../forms/validate';
import { Input } from '../input';
import { createGenre, updateGenre } from '../../services/genres';
import type { Genre } from '../../types/genre';
import { EntityEditModal } from './entity-edit-modal';

const rules: Rules = {
  name: [required('Vul een naam in.')],
};

export function GenresModal({ item, onClose, onSaved }: {
  item?: Genre;
  onClose: () => void;
  onSaved: (item: Genre) => void;
}) {
  return (
    <EntityEditModal rules={rules} type="genre" title={item ? 'Genre bewerken' : 'Genre toevoegen'} creating={!item} onClose={onClose} onSave={async (data, token) => {
      const payload = { name: String(data.get('name')).trim(), description: String(data.get('description')).trim() };
      const updated = await (item ? updateGenre(item.id, payload, token) : createGenre(payload, token));
      onSaved(updated);
    }}>{(errors) => <>
      <Input id="genre-name" name="name" label="Naam" error={errors.name} defaultValue={item?.name ?? ''} autoFocus required pattern=".*\S.*" helper="De naam van het genre." />
      <Input id="genre-description" name="description" label="Beschrijving" defaultValue={item?.description ?? ''}
        error={errors.description} helper="Een korte omschrijving van het genre." />
    </>}</EntityEditModal>
  );
}

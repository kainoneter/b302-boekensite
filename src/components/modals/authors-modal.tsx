import { required, year, max } from '../../forms/rules';
import type { Rules } from '../../forms/validate';
import { Input } from '../input';
import { createAuthor, updateAuthor } from '../../services/authors';
import type { Author } from '../../types/author';
import { EntityEditModal } from './entity-edit-modal';

const rules: Rules = {
  name: [required('Vul een naam in.')],
  birth_year: [required('Vul een geboortejaar in.'), year(),
    max(() => new Date().getFullYear(), 'Het geboortejaar mag niet in de toekomst liggen.')],
};

export function AuthorsModal({ item, onClose, onSaved }: {
  item?: Author;
  onClose: () => void;
  onSaved: (item: Author) => void;
}) {
  return (
    <EntityEditModal rules={rules} type="author" title={item ? 'Auteur bewerken' : 'Auteur toevoegen'} creating={!item} onClose={onClose} onSave={async (data, token) => {
      const payload = { name: String(data.get('name')).trim(), birth_year: Number(data.get('birth_year')) };
      const updated = await (item ? updateAuthor(item.id, payload, token) : createAuthor(payload, token));
      onSaved(updated);
    }}>{(errors) => <>
      <Input id="author-name" name="name" label="Naam" error={errors.name} defaultValue={item?.name ?? ''} autoFocus required pattern=".*\S.*" helper="De volledige naam van de auteur." />
      <Input id="author-birth-year" name="birth_year" label="Geboortejaar" defaultValue={item?.birth_year ?? ''}
        inputMode="numeric" required error={errors.birth_year} helper="Bijvoorbeeld 1923." />
    </>}</EntityEditModal>
  );
}

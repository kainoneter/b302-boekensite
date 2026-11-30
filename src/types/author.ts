export interface Author {
  id: number | string;
  name: string;
  birth_year: number | string;
  age?: number;
  books_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type AuthorInput = Pick<Author, 'name' | 'birth_year'>;

export interface Genre {
  id: number | string;
  name: string;
  description?: string | null;
  books_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type GenreInput = Pick<Genre, 'name' | 'description'>;

export interface Book {
  id: number | string;
  name: string;
  year: number | string;
  author: { id?: number | string; name: string };
  genres?: { id: number | string; name: string }[];
  genre?: { id?: number | string; name: string };
  author_id?: number | string;
  genre_id?: number | string;
}

export interface BookInput {
  name: string;
  year: number;
  author_id: number | string;
  genre_ids: (number | string)[];
}

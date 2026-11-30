import { authorizationHeaders } from '../api/permissions';
import api from '../api/axios';
import type { ApiResponse } from '../types/api';
import type { Author, AuthorInput } from '../types/author';

export async function getAuthors(signal?: AbortSignal): Promise<Author[]> {
  const response = await api.get<ApiResponse<Author[]>>('/authors', { signal });
  return response.data.data;
}

export async function getAuthor(id: Author['id'], signal?: AbortSignal): Promise<Author> {
  const response = await api.get<ApiResponse<Author>>(
    `/authors/${encodeURIComponent(id)}`,
    { signal },
  );
  return response.data.data;
}

export async function createAuthor(data: AuthorInput, token?: string | null): Promise<Author> {
  const response = await api.post<ApiResponse<Author>>('/authors', data, {
    headers: authorizationHeaders(token),
  });
  return response.data.data;
}

export async function updateAuthor(
  id: Author['id'],
  data: Partial<AuthorInput>,
  token?: string | null,
): Promise<Author> {
  const response = await api.patch<ApiResponse<Author>>(
    `/authors/${encodeURIComponent(id)}`,
    data,
    { headers: authorizationHeaders(token) },
  );
  return response.data.data;
}

export async function deleteAuthor(id: Author['id'], token?: string | null): Promise<void> {
  await api.delete(`/authors/${encodeURIComponent(id)}`, {
    headers: authorizationHeaders(token),
  });
}

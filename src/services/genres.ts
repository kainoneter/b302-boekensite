import { authorizationHeaders, adminRequest } from '../api/permissions';
import api from '../api/axios';
import type { ApiResponse } from '../types/api';
import type { Genre, GenreInput } from '../types/genre';

export async function getGenres(signal?: AbortSignal): Promise<Genre[]> {
  const response = await api.get<ApiResponse<Genre[]>>('/genres', { signal });
  return response.data.data;
}

export async function getGenre(id: Genre['id'], signal?: AbortSignal): Promise<Genre> {
  const response = await api.get<ApiResponse<Genre>>(
    `/genres/${encodeURIComponent(id)}`,
    { signal },
  );
  return response.data.data;
}

export async function createGenre(data: GenreInput, token?: string | null): Promise<Genre> {
  const response = await adminRequest(api.post<ApiResponse<Genre>>('/genres', data, {
    headers: authorizationHeaders(token),
  }));
  return response.data.data;
}

export async function updateGenre(
  id: Genre['id'],
  data: Partial<GenreInput>,
  token?: string | null,
): Promise<Genre> {
  const response = await adminRequest(api.patch<ApiResponse<Genre>>(
    `/genres/${encodeURIComponent(id)}`,
    data,
    { headers: authorizationHeaders(token) },
  ));
  return response.data.data;
}

export async function deleteGenre(id: Genre['id'], token?: string | null): Promise<void> {
  await adminRequest(api.delete(`/genres/${encodeURIComponent(id)}`, {
    headers: authorizationHeaders(token),
  }));
}

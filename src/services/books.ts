import { authorizationHeaders } from '../api/permissions';
import api from '../api/axios';
import type { ApiResponse } from '../types/api';
import type { Book, BookInput } from '../types/book';

export async function getBooks(signal?: AbortSignal): Promise<Book[]> {
  const response = await api.get<ApiResponse<Book[]>>('/books', { signal });
  return response.data.data;
}

export async function getBook(id: Book['id'], signal?: AbortSignal): Promise<Book> {
  const response = await api.get<ApiResponse<Book>>(
    `/books/${encodeURIComponent(id)}`,
    { signal },
  );
  return response.data.data;
}

export async function createBook(data: BookInput, token?: string | null): Promise<Book> {
  const response = await api.post<ApiResponse<Book>>('/books', data, {
    headers: authorizationHeaders(token),
  });
  return response.data.data;
}

export async function updateBook(
  id: Book['id'],
  data: Partial<BookInput>,
  token?: string | null,
): Promise<Book> {
  const response = await api.patch<ApiResponse<Book>>(
    `/books/${encodeURIComponent(id)}`,
    data,
    { headers: authorizationHeaders(token) },
  );
  return response.data.data;
}

export async function deleteBook(id: Book['id'], token?: string | null): Promise<void> {
  await api.delete(`/books/${encodeURIComponent(id)}`, {
    headers: authorizationHeaders(token),
  });
}

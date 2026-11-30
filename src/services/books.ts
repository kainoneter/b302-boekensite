import api from '../api/axios';
import type { Book } from '../types/book';
import type { ApiResponse } from '../types/api';

export async function getBooks(signal?: AbortSignal): Promise<Book[]> {
  const response = await api.get<ApiResponse<Book[]>>('/books', { signal });

  return response.data.data;
}

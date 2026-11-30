import { isAxiosError } from 'axios';

export function authorizationHeaders(token?: string | null) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class AdminOnlyError extends Error {
  constructor() {
    super('Alleen voor admins');
    this.name = 'AdminOnlyError';
  }
}

export async function adminRequest<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) {
      throw new AdminOnlyError();
    }
    throw error;
  }
}

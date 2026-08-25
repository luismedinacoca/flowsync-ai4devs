const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';

export interface User {
  id: number;
  fullName: string | null;
  email: string;
  initials: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * Error lanzado por la capa de API. `message` ya viene en un formato legible
 * para mostrar directamente al usuario (no un error genérico ni de consola).
 */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Extrae un mensaje legible del cuerpo de error del backend.
 * AdonisJS/Vine devuelve `{ errors: [{ message, field }] }` en validaciones (422)
 * y `{ errors: [{ message }] }` o `{ message }` en otros casos.
 */
function extractMessage(body: unknown, fallback: string): string {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    const errors = record.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      const first = errors[0] as Record<string, unknown>;
      if (typeof first.message === 'string') return first.message;
    }
    if (typeof record.message === 'string') return record.message;
  }
  return fallback;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Intenta más tarde.', 0);
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw new ApiError(
      extractMessage(payload, 'Ocurrió un error inesperado. Intenta de nuevo.'),
      response.status,
    );
  }

  // El backend envuelve las respuestas exitosas en `{ data: ... }`.
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const api = {
  signup(data: {
    fullName: string | null;
    email: string;
    password: string;
    passwordConfirmation: string;
  }) {
    return request<AuthResponse>('/api/v1/auth/signup', { method: 'POST', body: data });
  },

  login(data: { email: string; password: string }) {
    return request<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: data });
  },

  profile(token: string) {
    return request<User>('/api/v1/account/profile', { token });
  },

  logout(token: string) {
    return request<{ message: string }>('/api/v1/account/logout', {
      method: 'POST',
      token,
    });
  },
};

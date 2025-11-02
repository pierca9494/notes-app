interface RequestOptions extends RequestInit {
  parseJson?: boolean;
}

const defaultHeaders = {
  'Content-Type': 'application/json',
};

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ??
  'http://localhost:3000/api';

async function request<T>(path: string, options: RequestOptions = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      ...defaultHeaders,
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response
      .json()
      .catch(() => ({ message: response.statusText }));
    throw new Error(message?.message ?? 'Unexpected API error');
  }

  if (options.method === 'DELETE' || options.parseJson === false) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const httpClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  delete: (path: string) =>
    request<void>(path, {
      method: 'DELETE',
      parseJson: false,
    }),
};



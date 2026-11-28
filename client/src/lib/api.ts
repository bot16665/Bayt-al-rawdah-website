const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

type Options = Omit<RequestInit, "body"> & { auth?: boolean; body?: unknown };

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (options.auth !== false && token) headers.Authorization = `Bearer ${token}`;

  const { body, ...rest } = options;
  const payload = body === undefined || body === null || typeof body === "string" || body instanceof FormData ? body : JSON.stringify(body);
  // Catalog data changes when products are synced; never serve a stale server cache.
  const res = await fetch(`${API_URL}${path}`, { cache: 'no-store', ...rest, headers, body: payload as BodyInit | null | undefined });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new ApiError(data?.message || 'Request failed', res.status, data);
  }
  return data as T;
}

// One place for every API call, so cookies, JSON and error handling are the same everywhere.

export type FieldErrors = Record<string, string[] | undefined>;

export class ApiError extends Error {
  status: number;
  errors?: FieldErrors;

  constructor(status: number, message: string, errors?: FieldErrors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    // Send the httpOnly `token` cookie with the request.
    credentials: "include",
    headers: { "Content-Type": "application/json", ...init.headers },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(res.status, body.message ?? "Request failed", body.errors);
  }

  return body as T;
}

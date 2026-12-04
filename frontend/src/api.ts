// Lớp gọi API backend. Danh tính nằm ở cookie httpOnly; CSRF token giữ trong bộ nhớ.
let csrf = "";
export const setCsrf = (t: string) => { csrf = t; };

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public body: any) { super(message); }
}

export async function api<T = any>(method: string, url: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(method !== "GET" ? { "X-CSRF-Token": csrf } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = data?.error ?? {};
    throw new ApiError(res.status, err.code ?? "HTTP_" + res.status, err.message ?? res.statusText, data);
  }
  return data as T;
}

export const get = <T = any>(u: string) => api<T>("GET", u);
export const post = <T = any>(u: string, b?: unknown, h?: Record<string, string>) => api<T>("POST", u, b ?? {}, h);
export const patch = <T = any>(u: string, b?: unknown) => api<T>("PATCH", u, b ?? {});

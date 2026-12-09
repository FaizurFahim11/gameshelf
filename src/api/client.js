// The only file in the app that calls fetch().
// fetch() does not throw on 404 or 500, so request() checks res.ok and throws.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export async function request(url, options = {}) {
  const { body, headers, ...rest } = options;
  let res;
  try {
    res = await fetch(url, {
      ...rest,
      headers: body !== undefined ? { 'Content-Type': 'application/json', ...headers } : headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  if (!res.ok) {
    const err = new Error(`Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Helpers for the local json-server
export const db = {
  get: (path) => request(`${API_URL}${path}`),
  post: (path, body) => request(`${API_URL}${path}`, { method: 'POST', body }),
  patch: (path, body) => request(`${API_URL}${path}`, { method: 'PATCH', body }),
  del: (path) => request(`${API_URL}${path}`, { method: 'DELETE' }),
};

export const nowISO = () => new Date().toISOString();

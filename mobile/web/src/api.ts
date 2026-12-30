const API_BASE = (import.meta.env.VITE_ARTEX_API_BASE ?? '').replace(/\/$/, '');
let sessionToken: string | null = null;

export function setSessionToken(token: string | null) { sessionToken = token; }
export function hasSession() { return Boolean(sessionToken); }

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body) headers.set('Content-Type', 'application/json');
  if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`);
  const response = await fetch(`${API_BASE}/api${path}`, {
    ...init, headers, credentials: 'omit', redirect: 'error'
  });
  if (!response.ok) {
    let message = `${init.method ?? 'GET'} ${path}: ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body.error === 'string') message = body.error;
    } catch {}
    if (response.status === 401) setSessionToken(null);
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const artexApi = {
  authStatus: () => request<{ initialized: boolean }>('/auth/status'),
  login: async (username: string, password: string) => {
    const result = await request<{ token: string }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ username, password })
    });
    setSessionToken(result.token);
    return result;
  },
  logout: async () => {
    try { await request<void>('/auth/logout', { method: 'POST' }); }
    finally { setSessionToken(null); }
  }
};

// EventSource does not support custom Authorization headers. Use fetch streaming
// so the bearer token is not placed in a URL or query string.
export function openArtexEventStream(
  path: string,
  onMessage: (data: string) => void,
  onError?: () => void
) {
  if (!sessionToken) throw new Error('Faça login antes de abrir o fluxo de eventos.');
  const controller = new AbortController();
  void (async () => {
    try {
      const response = await fetch(`${API_BASE}/api${path}`, {
        headers: { Authorization: `Bearer ${sessionToken}`, Accept: 'text/event-stream' },
        credentials: 'omit',
        signal: controller.signal,
        redirect: 'error'
      });
      if (!response.ok || !response.body) throw new Error(`SSE HTTP ${response.status}`);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split('\n\n');
        buffer = chunks.pop() ?? '';
        for (const chunk of chunks) {
          const data = chunk.split('\n')
            .filter(line => line.startsWith('data:'))
            .map(line => line.slice(5).trim()).join('\n');
          if (data) onMessage(data);
        }
      }
    } catch {
      if (!controller.signal.aborted) onError?.();
    }
  })();
  return () => controller.abort();
}
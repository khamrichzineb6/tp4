const API_URL = import.meta.env.VITE_API_URL;
export const TOKEN_KEY = "chirpy.token";

// Le seul endroit du projet qui appelle fetch.
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event("chirpy:logout"));
    // fetch ne lève pas d'erreur sur un 4xx/5xx : on le fait ici, avec le message du backend.
    const body: { error?: string } = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res;
}

import type { WordWeight } from './types';

// VITE_API_URL lets you point at a deployed backend without rebuilding
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export async function analyzeUrl(url: string): Promise<WordWeight[]> {
  const res = await fetch(`${API_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  }).catch(() => {
    // fetch() rejects entirely on network failure (offline, DNS error, CORS block)
    throw Object.assign(new Error('network_error'), { status: 0 });
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const detail = (body as { detail?: string }).detail;
    // Attach the HTTP status so the caller can map it to a user-friendly message
    throw Object.assign(new Error(detail ?? `HTTP ${res.status}`), { status: res.status });
  }

  return res.json();
}

import type { WordWeight } from './types';

// VITE_API_URL lets you point at a deployed backend without rebuilding
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export async function analyzeUrl(url: string): Promise<WordWeight[]> {
  const res = await fetch(`${API_URL}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { detail?: string }).detail ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

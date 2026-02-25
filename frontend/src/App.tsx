import { useState } from 'react';
import { analyzeUrl } from './api';
import type { WordWeight, AppStatus } from './types';
import { MAX_WORDS } from './types';
import UrlInput from './components/UrlInput';

// State machine: idle → loading → success | error
// selectedWord lives here so the info panel (outside Canvas) can read it
export default function App() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<AppStatus>('idle');
  const [words, setWords] = useState<WordWeight[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!url.trim()) return;
    setStatus('loading');
    setError(null);
    try {
      const raw = await analyzeUrl(url.trim());
      const normalized = raw
        .map(w => ({ ...w, weight: Math.min(1, Math.max(0, w.weight)) }))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, MAX_WORDS);
      setWords(normalized);
      setStatus('success');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
      setStatus('error');
    }
  }

  return (
    <>
      <UrlInput
        url={url}
        onChange={setUrl}
        onSubmit={handleSubmit}
        disabled={status === 'loading'}
      />

      {(status === 'error' || error) && (
        <div className="error-banner">{error}</div>
      )}

      <div className="canvas-area">
        {status === 'loading' && (
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
        )}

        {status === 'idle' && (
          <div className="overlay-message">
            <p className="idle-text">Enter a URL above to visualize it</p>
          </div>
        )}

        {status === 'success' && (
          <ul style={{ padding: '20px', lineHeight: 2, color: '#8899cc', fontSize: 13 }}>
            {words.map((w, i) => (
              <li key={w.word}>
                <strong style={{ color: '#c0d0f0' }}>{w.word}</strong>
                {' '}— {w.weight.toFixed(4)} (rank {i + 1})
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

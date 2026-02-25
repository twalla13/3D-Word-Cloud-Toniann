import { useState } from 'react';
import { analyzeUrl } from './api';
import type { WordWeight, AppStatus } from './types';
import { MAX_WORDS } from './types';
import UrlInput from './components/UrlInput';
import WordCloud from './components/WordCloud';

// State machine: idle → loading → success | error
// selectedWord lives here so the info panel (outside Canvas) can read it
export default function App() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<AppStatus>('idle');
  const [words, setWords] = useState<WordWeight[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<WordWeight | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);

  async function handleSubmit() {
    if (!url.trim()) return;
    setStatus('loading');
    setError(null);
    setSelectedWord(null);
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

  const selectedRank = selectedWord
    ? words.findIndex(w => w.word === selectedWord.word) + 1
    : null;

  return (
    <>
      <UrlInput
        url={url}
        onChange={setUrl}
        onSubmit={handleSubmit}
        disabled={status === 'loading'}
      />

      {(status === 'error' && error) && (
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
            <div className="welcome-card">
              <h2>3D Word Cloud</h2>
              <p className="welcome-subtitle">Visualize the key topics of any news article in 3D.</p>
              <div className="welcome-section">
                <p className="welcome-label">Getting started</p>
                <p>Pick a sample URL from the <strong>Try:</strong> bar above, or paste your own, then click <strong>Analyze</strong>.</p>
              </div>
              <div className="welcome-section">
                <p className="welcome-label">Interacting with the cloud</p>
                <ul>
                  <li>Drag to rotate the sphere</li>
                  <li>Scroll to zoom in and out</li>
                  <li>Click any word to highlight it and see its weight</li>
                </ul>
              </div>
              <div className="welcome-section">
                <p className="welcome-label">Controls bar (appears after analyzing)</p>
                <ul>
                  <li><strong>Pause / Resume Rotation</strong> — toggle auto-spin</li>
                  <li><strong>Reset View</strong> — return camera to default position</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {status === 'success' && (
          <WordCloud
            words={words}
            selectedWord={selectedWord}
            onSelectWord={setSelectedWord}
            autoRotate={autoRotate}
            resetTrigger={resetTrigger}
          />
        )}

        {selectedWord && (
          <div className="info-panel">
            <h4>{selectedWord.word}</h4>
            <p>Weight: <span>{selectedWord.weight.toFixed(4)}</span></p>
            <p>Rank: <span>#{selectedRank} of {words.length}</span></p>
          </div>
        )}
      </div>

      {status === 'success' && (
        <div className="controls-bar">
          <button
            className={`btn-secondary${autoRotate ? ' active' : ''}`}
            onClick={() => setAutoRotate(r => !r)}
          >
            {autoRotate ? 'Pause Rotation' : 'Resume Rotation'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => setResetTrigger(t => t + 1)}
          >
            Reset View
          </button>
          <span className="controls-hint">Click a word to highlight it · Drag to rotate · Scroll to zoom</span>
        </div>
      )}
    </>
  );
}

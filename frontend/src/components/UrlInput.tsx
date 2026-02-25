interface Props {
  url: string;
  onChange: (url: string) => void;
  onSubmit: () => void;
  disabled: boolean;
}

// Some sites block automated scraping. If a URL fails, try httpbin or another public blog article.
const SAMPLES = [
  { label: 'httpbin (test)', url: 'https://httpbin.org/html' },
  { label: 'Cloudflare Blog', url: 'https://blog.cloudflare.com/vinext/' },
  { label: 'Ars Technica', url: 'https://arstechnica.com/science/2026/02/boozy-chimps-fail-urine-test-confirm-hotly-debated-theory/' },
];

export default function UrlInput({ url, onChange, onSubmit, disabled }: Props) {
  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !disabled) onSubmit();
  }

  return (
    <>
      <div className="input-bar">
        <input
          type="url"
          placeholder="https://example.com/article"
          value={url}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
        />
        <button className="btn-primary" onClick={onSubmit} disabled={disabled || !url.trim()}>
          {disabled ? 'Analyzing…' : 'Analyze'}
        </button>
      </div>
      <div className="sample-chips">
        <span>Try:</span>
        {SAMPLES.map(s => (
          <button
            key={s.url}
            className="chip"
            disabled={disabled}
            onClick={() => onChange(s.url)}
          >
            {s.label}
          </button>
        ))}
      </div>
    </>
  );
}

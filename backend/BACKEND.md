# Backend

Python + FastAPI service that accepts a news article URL, extracts the main text, and returns a ranked list of keywords with weights for the 3D word cloud frontend.

---

## Structure

```
backend/
├── main.py          # FastAPI app, CORS, routes, Pydantic models
├── extractor.py     # Article fetching and text extraction
├── nlp.py           # TF-IDF keyword extraction
└── requirements.txt # Dependencies
```

---

## API

### `POST /analyze`

**Request**

```json
{ "url": "https://example.com/article" }
```

**Response**

```json
[
  { "word": "inflation", "weight": 1.0 },
  { "word": "interest rate", "weight": 0.87 },
  { "word": "economy", "weight": 0.73 }
]
```

Weights are normalized to `[0.0, 1.0]` — the top keyword always has weight `1.0`.

**Errors**

| Scenario | Status |
|---|---|
| Malformed URL | `422` — Pydantic validation |
| Article fetch fails (4xx/5xx) | `400` — with upstream status code |
| No readable text found | `422` |

---

## How It Works

### 1. `extractor.py` — Fetch and clean

`fetch_article_text(url)` makes an async HTTP GET with a browser-like `User-Agent` header (required by many sites). The raw HTML is passed to `trafilatura`, which strips navigation, ads, and boilerplate to return only the article body. Returns `""` if extraction fails.

### 2. `nlp.py` — Keyword extraction

`extract_keywords(text)` runs scikit-learn's `TfidfVectorizer` on the article text:

- `stop_words="english"` removes common words (the, and, is…)
- `ngram_range=(1, 2)` captures both single words and two-word phrases ("interest rate", "climate change")
- `max_features=200` caps the vocabulary for efficiency
- Results are sorted by score, trimmed to the top `TOP_N`, and normalized so the highest-scoring word has weight `1.0`

### 3. `main.py` — FastAPI app

Defines two Pydantic models (`AnalyzeRequest`, `WordWeight`) for typed request/response validation. CORS is configured from the `CORS_ORIGINS` environment variable so the frontend origin can be set without code changes.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |
| `TOP_N` | `50` | Number of keywords to return |
| `REQUEST_TIMEOUT` | `15` | HTTP request timeout in seconds |

---

## Running Locally

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Interactive docs available at `http://localhost:8000/docs`.

---

## Dependencies

| Package | Purpose |
|---|---|
| `fastapi` | Web framework |
| `uvicorn` | ASGI server |
| `httpx` | Async HTTP client |
| `trafilatura` | HTML → clean article text |
| `scikit-learn` | TF-IDF vectorizer |
| `pydantic` | Request/response validation |

# 3D Word Cloud

Paste a news article URL and get back an interactive 3D word cloud of its key topics. The backend crawls the article, extracts keywords via TF-IDF, and the frontend renders them on a rotating sphere using React Three Fiber.

---

## Quick Start

From the repo root:

```bash
./setup.sh
```

This will:
- Create a Python virtual environment and install backend dependencies
- Install frontend npm packages
- Start both servers and confirm the backend is up before opening the frontend

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| API docs | http://localhost:8000/docs |

Press **Ctrl+C** to stop both servers.

---

## Manual Setup

If you prefer to run each part separately:

**Backend**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend** (separate terminal)
```bash
cd frontend
npm install
npm run dev
```

---

## Libraries Used

### Backend
| Library | Purpose |
|---|---|
| FastAPI | Web framework and API routing |
| Uvicorn | ASGI server |
| httpx | Async HTTP client for fetching articles |
| trafilatura | Extracts clean article text from HTML |
| scikit-learn | TF-IDF keyword extraction |
| pydantic | Request/response validation and URL parsing |

### Frontend
| Library | Purpose |
|---|---|
| React 19 + TypeScript | UI framework |
| Vite | Dev server and build tool |
| React Three Fiber | React renderer for Three.js |
| @react-three/drei | `Text`, `Billboard`, `OrbitControls` helpers |
| Three.js | 3D engine |

---

## How It Works

1. User enters a news article URL in the input field
2. Frontend POSTs `{ "url": "..." }` to `POST /analyze`
3. Backend fetches the page with `httpx`, strips boilerplate with `trafilatura`, and runs TF-IDF via scikit-learn
4. Returns up to 50 keywords with normalized weights `[0.0 – 1.0]`
5. Frontend places words on a Fibonacci sphere — heavier words are larger, brighter, and sit slightly further out
6. OrbitControls let you rotate and zoom; clicking a word dims all others and shows its weight and rank

---

## Notes and Assumptions

- **Crawling**: Some sites block automated requests (Wikipedia, paywalled news). The three pre-loaded sample URLs are verified to work. If a URL returns an error, try a different article.
- **TF-IDF over LDA/BERTopic**: Chosen for speed and reliability. No model downloads required, results are deterministic.
- **Word cap**: The frontend hard-caps at 60 words regardless of what the backend returns, to keep the 3D scene performant.
- **Font format**: React Three Fiber's text renderer (troika-three-text) requires TTF, OTF, or WOFF — not WOFF2. The bundled font is Inter Regular in WOFF format.
- **CORS**: The backend defaults to allowing `http://localhost:5173`. Override with the `CORS_ORIGINS` environment variable if running on a different port.

---

## Tests

```bash
cd backend
source .venv/bin/activate
pytest -v
```

13 tests across `test_nlp.py` (unit) and `test_main.py` (integration). All external HTTP calls are mocked — no network access required. Each test prints its description in the terminal.

You can also try the API interactively at `http://localhost:8000/docs`. The `POST /analyze` endpoint includes five pre-loaded examples covering the main scenarios — select one from the dropdown in the "Try it out" panel and hit Execute.

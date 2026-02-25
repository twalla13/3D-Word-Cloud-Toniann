# Frontend

React + TypeScript single-page app that sends a news article URL to the backend, then visualizes the returned keywords as an interactive 3D word cloud rendered with React Three Fiber.

---

## Tech Stack

| Library | Purpose |
|---|---|
| React 19 + TypeScript | UI framework and type safety |
| Vite 7 | Dev server and build tool |
| React Three Fiber | React renderer for Three.js |
| @react-three/drei | Helpers: `Text`, `Billboard`, `OrbitControls` |
| Three.js | 3D engine underneath R3F |

---

## File Structure

```
frontend/
├── public/
│   └── fonts/
│       └── Inter.woff2         # font loaded by <Text> (troika-three-text)
├── src/
│   ├── main.tsx                # Vite entry point
│   ├── App.tsx                 # State machine + layout
│   ├── api.ts                  # POST /analyze fetch wrapper
│   ├── types.ts                # WordWeight interface, AppStatus, MAX_WORDS
│   ├── index.css               # Dark theme, all component styles
│   └── components/
│       ├── UrlInput.tsx        # URL input, submit button, sample chips
│       ├── WordCloud.tsx       # <Canvas> wrapper
│       ├── CloudScene.tsx      # Fibonacci sphere layout, group rotation
│       └── Word.tsx            # Single word: Billboard + Text + hover/click
```

---

## Running Locally

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

The app expects the backend running at `http://localhost:8000`. To override:

```bash
VITE_API_URL=http://your-backend-host npm run dev
```

---

## Sample URLs

Click any chip below the input to populate it (does not auto-submit):

| Label | URL | Notes |
|---|---|---|
| httpbin (test) | `https://httpbin.org/html` | Always works — good for quick testing |
| Cloudflare Blog | `https://blog.cloudflare.com/vinext/` | Real article, crawling allowed |
| Ars Technica | `https://arstechnica.com/science/2026/02/boozy-chimps-fail-urine-test-confirm-hotly-debated-theory/` | Real article, crawling allowed |

> Note: Some sites block automated scraping. If a URL returns an error, try httpbin or another public blog post.

---

## Key Implementation Decisions

### Fibonacci Sphere Layout
Words are distributed across a sphere using the golden angle (`π × (3 − √5)`), which guarantees even spacing with no clustering. High-weight words sit slightly further from the sphere surface via a radius offset (`0.15 + 0.65 × weight`) so they visually pop.

### Weight → Font Size (Perceptual Scaling)
```ts
fontSize = 0.22 + (0.85 - 0.22) * Math.pow(weight, 0.75)
```
A linear mapping compresses low-weight words too much. Raising weight to `0.75` gives better visual separation across the full range.

### Billboard (Camera-Facing Text)
Each word is wrapped in drei's `<Billboard>` so it always faces the camera. This avoids expensive per-frame `lookAt` calculations on individual meshes — only the parent group rotates in `useFrame`.

### Rotation Animation
Only the parent `<group>` is touched per frame — not individual word components. This keeps the render cost flat regardless of word count.

### Data Normalization (Frontend)
Before rendering, the frontend clamps weights to `[0, 1]`, sorts by weight descending, and hard-caps at `MAX_WORDS = 60`. This ensures deterministic, consistent output even if the backend response changes.

### Auto-Rotate + Reset View
Two UI controls outside the Canvas (plain HTML buttons) let the user pause/resume the sphere rotation and reset the OrbitControls camera to its starting position.

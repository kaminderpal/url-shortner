# URL Shortner (Express)

Minimal Express scaffold for a URL shortener.

## Setup

```bash
npm install
npm run dev
```

Server starts at `http://localhost:3000`.
Set `LOG_LEVEL` (for example `debug`, `info`, `warn`, `error`) to control Winston log verbosity.
Each HTTP request is logged with method, path, status, and latency.

## API

- `POST /api/shorten`
  - Body: `{ "url": "https://example.com" }` or `{ "url": "example.com" }`
  - Returns short code and short URL.
- `GET /:code`
  - Redirects to original URL if found.

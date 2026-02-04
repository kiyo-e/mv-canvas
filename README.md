# Audio Edit Sandbox

A Cloudflare Worker + Sandbox app for trimming audio and adding fade in/out via ffmpeg.

## Features

- Upload audio in the browser
- Trim by start/end time
- Fade in and fade out
- Lossless output when possible (copy or FLAC/WAV)

## Endpoints

- `GET /` returns the editor UI
- `POST /api/edit` accepts multipart form data with:
  - `audio` (file)
  - `start` (seconds)
  - `end` (seconds)
  - `fadeIn` (seconds)
  - `fadeOut` (seconds)
  - `format` (`original`, `flac`, or `wav`)

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:8787/` and use the editor.

## Deploy

```bash
npm run deploy
```

After first deployment, wait a few minutes for container provisioning before making requests.

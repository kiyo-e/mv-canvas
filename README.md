# Music Video Canvas

A Cloudflare Worker + Sandbox app for trimming audio, arranging images on a timeline, and exporting music videos via ffmpeg.

## Features

- Upload audio in the browser
- Trim by start/end time
- Fade in and fade out
- Upload or generate images for a visual timeline
- Drag/resize image segments synced to audio
- Export lossless audio or MP4 video

## Endpoints

- `GET /` returns the editor UI
- `POST /api/edit` accepts multipart form data with:
  - `audio` (file)
  - `start` (seconds)
  - `end` (seconds)
  - `fadeIn` (seconds)
  - `fadeOut` (seconds)
  - `format` (`original`, `flac`, or `wav`)
- `POST /api/image/generate` accepts JSON with:
  - `prompt` (string)
- `POST /api/image/edit` accepts JSON with:
  - `prompt` (string)
  - `imageBase64` (string)
  - `mimeType` (string)
- `POST /api/video` accepts multipart form data with:
  - `audio` (file)
  - `start` (seconds)
  - `end` (seconds)
  - `fadeIn` (seconds)
  - `fadeOut` (seconds)
  - `timelineFit` (`extend_last`, `fill_black`, `error`)
  - `resolution` (`1080x1920`, `1920x1080`, `1080x1080`)
  - `fps` (`24`, `30`, `60`)
  - `segments` (JSON string of `{ id, start, end, imageId }[]`)
  - `image_<id>` (image files referenced in `segments`)

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:8787/` and use the editor.

To enable Gemini image generation, set the API key:

```bash
wrangler secret put GEMINI_API_KEY
```

Optional model override:

```bash
wrangler secret put GEMINI_IMAGE_MODEL
```

## Deploy

```bash
npm run deploy
```

After first deployment, wait a few minutes for container provisioning before making requests.

# Music Video Canvas Tool

## Goal

Provide a browser-based music video canvas that trims audio, applies fades, and lets users build a visual timeline of images for MP4 export.

## Core Flow

1. User opens the editor in the browser.
2. User uploads an audio file and sets trim/fade parameters.
3. User uploads or generates images and arranges them on a timeline.
4. The Worker writes assets to the Sandbox container.
5. ffmpeg renders audio-only output or a full MP4 video.
6. The edited audio or video is returned to the browser for playback/download.

## Non-Goals

- Multi-track editing (audio or video)
- Persistent media storage or accounts
- Collaborative editing

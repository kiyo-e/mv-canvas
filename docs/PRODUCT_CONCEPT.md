# Audio Edit Sandbox Tool

## Goal

Provide a simple browser-based audio editor that can trim clips and apply fade in/out, with lossless output when possible.

## Core Flow

1. User opens the editor in the browser.
2. User uploads an audio file and sets trim/fade parameters.
3. The Worker writes the file to the Sandbox container.
4. ffmpeg runs to produce the edited audio.
5. The edited audio is returned to the browser for playback/download.

## Non-Goals

- Multi-track editing
- Waveform visualization
- Account or storage features

import { getSandbox } from '@cloudflare/sandbox';
import type { ISandbox } from '@cloudflare/sandbox';

export { Sandbox } from '@cloudflare/sandbox';

const AUDIO_EDITOR_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Audio Edit Sandbox</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=DM+Sans:wght@400;500;600;700&display=swap');

      :root {
        --bg-deep: #0d0f12;
        --bg-panel: #14171c;
        --bg-surface: #1a1e24;
        --bg-elevated: #22272e;
        --border: #2d343e;
        --border-subtle: #252b33;
        --text-primary: #e8ecf2;
        --text-secondary: #8b95a5;
        --text-muted: #5a6577;
        --accent: #00d4aa;
        --accent-dim: rgba(0, 212, 170, 0.15);
        --accent-glow: rgba(0, 212, 170, 0.4);
        --warning: #ff6b4a;
        --warning-dim: rgba(255, 107, 74, 0.15);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "DM Sans", system-ui, sans-serif;
        color: var(--text-primary);
        background: var(--bg-deep);
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px 16px;
        position: relative;
      }

      body::before {
        content: "";
        position: fixed;
        inset: 0;
        background:
          radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0, 212, 170, 0.08) 0%, transparent 50%),
          radial-gradient(ellipse 60% 40% at 100% 100%, rgba(0, 140, 255, 0.05) 0%, transparent 50%);
        pointer-events: none;
      }

      body::after {
        content: "";
        position: fixed;
        inset: 0;
        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
        opacity: 0.025;
        pointer-events: none;
      }

      .shell {
        width: 100%;
        max-width: 1140px;
        display: grid;
        gap: 16px;
        position: relative;
        z-index: 1;
      }

      header {
        background: var(--bg-panel);
        border-radius: 12px;
        padding: 20px 24px;
        border: 1px solid var(--border-subtle);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        animation: slideIn 400ms cubic-bezier(0.16, 1, 0.3, 1);
        position: relative;
        overflow: hidden;
      }

      header::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--accent-dim), transparent);
      }

      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateY(-8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .logo {
        width: 42px;
        height: 42px;
        background: linear-gradient(135deg, var(--accent) 0%, #00a88a 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 16px var(--accent-glow);
      }

      .logo svg {
        width: 22px;
        height: 22px;
        fill: var(--bg-deep);
      }

      .kicker {
        font-family: "JetBrains Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: var(--accent);
        margin: 0 0 4px;
        font-weight: 500;
      }

      h1 {
        margin: 0;
        font-size: 22px;
        font-weight: 600;
        letter-spacing: -0.02em;
        color: var(--text-primary);
      }

      .subtitle {
        margin: 4px 0 0;
        font-size: 13px;
        color: var(--text-secondary);
      }

      .status-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 8px;
        background: var(--accent-dim);
        border: 1px solid rgba(0, 212, 170, 0.2);
      }

      .status-led {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 8px var(--accent-glow);
        animation: pulse 2s ease-in-out infinite;
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }

      .status-text {
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--accent);
      }

      main {
        display: grid;
        grid-template-columns: 1fr 340px;
        gap: 16px;
        animation: slideIn 400ms cubic-bezier(0.16, 1, 0.3, 1) 80ms both;
      }

      @media (max-width: 900px) {
        main {
          grid-template-columns: 1fr;
        }
      }

      .panel {
        background: var(--bg-panel);
        border-radius: 12px;
        padding: 20px;
        border: 1px solid var(--border-subtle);
        min-width: 0;
      }

      .panel-label {
        font-family: "JetBrains Mono", monospace;
        font-size: 9px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--text-muted);
        margin: 0 0 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--border-subtle);
      }

      .wavebox {
        display: grid;
        gap: 14px;
      }

      .wave-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .file-meta {
        font-family: "JetBrains Mono", monospace;
        font-size: 13px;
        font-weight: 500;
        color: var(--text-secondary);
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .controls {
        display: flex;
        gap: 6px;
      }

      button,
      input,
      select {
        font-family: inherit;
      }

      button {
        border: none;
        padding: 10px 16px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        background: var(--accent);
        color: var(--bg-deep);
        transition: all 150ms ease;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 44px;
        min-height: 44px;
      }

      button:hover {
        background: #00e6b8;
        box-shadow: 0 4px 20px var(--accent-glow);
        transform: translateY(-1px);
      }

      button:active {
        transform: translateY(0);
      }

      button:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }

      button.secondary {
        background: var(--bg-elevated);
        color: var(--text-primary);
        border: 1px solid var(--border);
      }

      button.secondary:hover {
        background: var(--bg-surface);
        border-color: var(--text-muted);
        box-shadow: none;
      }

      button.ghost {
        background: transparent;
        border: 1px solid var(--border);
        color: var(--text-secondary);
      }

      button.ghost:hover {
        border-color: var(--text-muted);
        color: var(--text-primary);
        box-shadow: none;
      }

      button svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
      }

      button.icon-only {
        padding: 10px;
        min-width: 44px;
      }

      button.icon-only svg {
        width: 18px;
        height: 18px;
      }

      .play-btn.is-playing {
        background: var(--warning);
      }

      .play-btn.is-playing:hover {
        background: #ff8066;
        box-shadow: 0 4px 20px rgba(255, 107, 74, 0.4);
      }

      #waveform {
        height: 180px;
        background: var(--bg-surface);
        border-radius: 8px;
        border: 1px solid var(--border);
        padding: 8px;
        position: relative;
        cursor: pointer;
      }

      #waveform::before {
        content: "";
        position: absolute;
        inset: 8px;
        background: repeating-linear-gradient(
          90deg,
          transparent,
          transparent 49px,
          var(--border-subtle) 49px,
          var(--border-subtle) 50px
        );
        opacity: 0.5;
        pointer-events: none;
        border-radius: 4px;
      }

      .waveform-loading {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-surface);
        border-radius: 8px;
        z-index: 10;
      }

      .waveform-loading.hidden {
        display: none;
      }

      .loader {
        width: 32px;
        height: 32px;
        border: 3px solid var(--border);
        border-top-color: var(--accent);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      .waveform-hint {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
        font-size: 13px;
        pointer-events: none;
      }

      .waveform-hint.hidden {
        display: none;
      }

      .transport {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .transport-controls {
        display: flex;
        align-items: center;
        gap: 4px;
      }

      @media (max-width: 600px) {
        .wave-header {
          flex-direction: column;
          align-items: stretch;
        }
        .transport {
          justify-content: center;
        }
      }

      .timeline {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        font-size: 13px;
        color: var(--text-secondary);
      }

      .time-display {
        font-family: "JetBrains Mono", monospace;
        font-size: 13px;
        font-weight: 500;
        background: var(--bg-surface);
        padding: 6px 10px;
        border-radius: 6px;
        border: 1px solid var(--border-subtle);
      }

      .time-display span:first-child {
        color: var(--accent);
      }

      .volume-control {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 10px;
        background: var(--bg-surface);
        border-radius: 6px;
        border: 1px solid var(--border-subtle);
        min-width: 0;
      }

      .volume-control svg {
        width: 16px;
        height: 16px;
        fill: var(--text-muted);
        flex-shrink: 0;
      }

      .volume-control input[type="range"] {
        width: 70px;
        min-width: 50px;
      }

      .zoom-control {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
      }

      .zoom-control input[type="range"] {
        width: 80px;
      }

      .keyboard-hint {
        font-family: "JetBrains Mono", monospace;
        font-size: 10px;
        color: var(--text-muted);
        margin-left: auto;
      }

      .keyboard-hint kbd {
        display: inline-block;
        padding: 2px 5px;
        background: var(--bg-surface);
        border: 1px solid var(--border);
        border-radius: 3px;
        font-size: 9px;
      }

      @media (max-width: 700px) {
        .keyboard-hint {
          display: none;
        }
      }

      .note {
        font-size: 12px;
        color: var(--text-muted);
        padding: 10px 12px;
        background: var(--bg-surface);
        border-radius: 6px;
        border-left: 2px solid var(--border);
      }

      #trim-summary {
        font-family: "JetBrains Mono", monospace;
        border-left-color: var(--accent);
        background: var(--accent-dim);
      }

      form {
        display: grid;
        gap: 16px;
      }

      .section-title {
        font-family: "JetBrains Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--text-muted);
        margin: 0 0 8px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--border-subtle);
      }

      label {
        display: grid;
        gap: 6px;
        font-size: 12px;
        font-weight: 500;
        color: var(--text-secondary);
        min-width: 0;
      }

      input,
      select {
        padding: 10px 12px;
        border-radius: 6px;
        border: 1px solid var(--border);
        background: var(--bg-surface);
        color: var(--text-primary);
        font-size: 13px;
        transition: border-color 150ms ease, box-shadow 150ms ease;
        width: 100%;
        min-width: 0;
      }

      input:focus,
      select:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-dim);
      }

      input[type="number"] {
        font-family: "JetBrains Mono", monospace;
      }

      input[type="file"] {
        padding: 12px;
        background: var(--bg-surface);
        cursor: pointer;
        border-style: dashed;
        width: 100%;
        max-width: 100%;
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      input[type="file"]:hover {
        border-color: var(--text-muted);
      }

      input[type="file"]::file-selector-button {
        font-family: "DM Sans", sans-serif;
        font-size: 12px;
        font-weight: 600;
        padding: 6px 12px;
        margin-right: 12px;
        border: none;
        border-radius: 4px;
        background: var(--accent);
        color: var(--bg-deep);
        cursor: pointer;
        transition: background 150ms ease;
      }

      input[type="file"]::file-selector-button:hover {
        background: #00e6b8;
      }

      input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        height: 6px;
        background: var(--bg-elevated);
        border-radius: 3px;
        border: none;
        padding: 0;
      }

      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 14px;
        height: 14px;
        background: var(--accent);
        border-radius: 50%;
        cursor: pointer;
        box-shadow: 0 2px 8px var(--accent-glow);
        transition: transform 150ms ease;
      }

      input[type="range"]::-webkit-slider-thumb:hover {
        transform: scale(1.15);
      }

      input[type="range"]::-moz-range-thumb {
        width: 14px;
        height: 14px;
        background: var(--accent);
        border-radius: 50%;
        cursor: pointer;
        border: none;
        box-shadow: 0 2px 8px var(--accent-glow);
      }

      select {
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b95a5' stroke-width='2'%3E%3Cpolyline points='6,9 12,15 18,9'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        padding-right: 36px;
      }

      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 10px;
      }

      .grid .duration-field {
        grid-column: 1 / -1;
      }

      .fade-controls {
        display: grid;
        gap: 10px;
      }

      .fade-row {
        display: grid;
        grid-template-columns: 1fr 60px;
        grid-template-rows: auto auto;
        align-items: center;
        gap: 6px 10px;
        padding: 10px 12px;
        background: var(--bg-surface);
        border-radius: 6px;
        border: 1px solid var(--border-subtle);
      }

      .fade-row label {
        font-family: "JetBrains Mono", monospace;
        font-size: 11px;
        letter-spacing: 0.02em;
        margin: 0;
      }

      .fade-row input[type="range"] {
        grid-column: 1 / -1;
        min-width: 0;
      }

      .fade-row input[type="number"] {
        padding: 6px 8px;
        font-size: 12px;
        min-width: 0;
      }

      .actions {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 10px;
        padding-top: 8px;
      }

      .output {
        margin-top: 16px;
        padding: 14px;
        border-radius: 8px;
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        display: grid;
        gap: 10px;
      }

      .output-header {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .output-led {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--text-muted);
      }

      .output-led.ready {
        background: var(--accent);
        box-shadow: 0 0 6px var(--accent-glow);
      }

      .output-led.processing {
        background: var(--warning);
        box-shadow: 0 0 6px rgba(255, 107, 74, 0.4);
        animation: pulse 0.5s ease-in-out infinite;
      }

      .status {
        font-family: "JetBrains Mono", monospace;
        font-size: 12px;
        font-weight: 500;
        color: var(--text-secondary);
      }

      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
      }

      button:disabled:hover {
        transform: none;
        box-shadow: none;
      }

      .render-btn {
        position: relative;
        overflow: hidden;
      }

      .render-btn .progress-bar {
        position: absolute;
        left: 0;
        bottom: 0;
        height: 3px;
        background: var(--bg-deep);
        width: 0;
        transition: width 100ms ease;
      }

      .render-btn.is-rendering {
        background: var(--warning);
      }

      .render-btn.is-rendering:hover {
        background: var(--warning);
        box-shadow: none;
      }

      audio {
        width: 100%;
        height: 36px;
        border-radius: 6px;
      }

      audio::-webkit-media-controls-panel {
        background: var(--bg-elevated);
      }

      /* WaveSurfer region styling - larger resize handles for better UX */
      .wavesurfer-region {
        border-radius: 4px;
      }

      .wavesurfer-handle {
        width: 14px !important;
        background: var(--accent) !important;
        border-radius: 4px !important;
        opacity: 0.9 !important;
        cursor: ew-resize !important;
        transition: opacity 150ms ease, background 150ms ease !important;
      }

      .wavesurfer-handle:hover {
        opacity: 1 !important;
        background: #00e6b8 !important;
        box-shadow: 0 0 12px var(--accent-glow);
      }

      .wavesurfer-handle-start {
        border-radius: 4px 0 0 4px !important;
      }

      .wavesurfer-handle-end {
        border-radius: 0 4px 4px 0 !important;
      }

      a.download {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--accent);
        font-size: 13px;
        font-weight: 600;
        text-decoration: none;
        transition: color 150ms ease;
      }

      a.download:hover {
        color: #00e6b8;
        text-decoration: underline;
      }

      a.download svg {
        width: 14px;
        height: 14px;
        fill: currentColor;
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <header>
        <div class="brand">
          <div class="logo">
            <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
          </div>
          <div>
            <p class="kicker">Audio Sandbox</p>
            <h1>Waveform Editor</h1>
            <p class="subtitle">Trim, fade, and export your audio files</p>
          </div>
        </div>
        <div class="status-badge" id="engine-status">
          <div class="status-led"></div>
          <span class="status-text">Ready</span>
        </div>
      </header>

      <main>
        <section class="panel">
          <p class="panel-label">Waveform</p>
          <div class="wavebox">
            <div class="wave-header">
              <div class="file-meta" id="file-meta">No file loaded</div>
              <div class="transport">
                <div class="transport-controls">
                  <button type="button" id="skip-back" class="icon-only secondary" aria-label="Skip back 5 seconds" title="Skip back 5s">
                    <svg viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
                  </button>
                  <button type="button" id="play" class="play-btn icon-only" aria-label="Play/Pause" title="Play (Space)">
                    <svg id="play-icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    <svg id="pause-icon" viewBox="0 0 24 24" style="display:none"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                  </button>
                  <button type="button" id="stop" class="icon-only secondary" aria-label="Stop" title="Stop">
                    <svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12"/></svg>
                  </button>
                  <button type="button" id="skip-forward" class="icon-only secondary" aria-label="Skip forward 5 seconds" title="Skip forward 5s">
                    <svg viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
                  </button>
                </div>
                <div class="volume-control">
                  <svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                  <input type="range" id="volume" min="0" max="1" step="0.01" value="1" aria-label="Volume" />
                </div>
              </div>
            </div>

            <div id="waveform">
              <div class="waveform-loading hidden" id="waveform-loading">
                <div class="loader"></div>
              </div>
              <div class="waveform-hint" id="waveform-hint">Upload an audio file to begin</div>
            </div>

            <div class="timeline">
              <div class="time-display">
                <span id="current-time">0:00</span> / <span id="total-time">0:00</span>
              </div>
              <div class="zoom-control">
                <span>Zoom</span>
                <input id="zoom" type="range" min="0" max="200" value="0" aria-label="Zoom level" />
              </div>
              <div class="keyboard-hint">
                <kbd>Space</kbd> <kbd>←</kbd> <kbd>→</kbd>
              </div>
            </div>

            <div class="note">Drag the highlighted region to select trim area. Resize edges to adjust.</div>
            <div id="trim-summary" class="note">Trim: --</div>
          </div>
        </section>

        <section class="panel">
          <p class="panel-label">Controls</p>
          <form id="editor-form">
            <div>
              <p class="section-title">Source</p>
              <label>
                Audio File
                <input id="audio" name="audio" type="file" accept="audio/*" required />
              </label>
            </div>

            <div>
              <p class="section-title">Trim Range</p>
              <div class="grid">
                <label>
                  Start (s)
                  <input id="start" name="start" type="number" step="0.01" value="0" />
                </label>
                <label>
                  End (s)
                  <input id="end" name="end" type="number" step="0.01" value="0" />
                </label>
                <label class="duration-field">
                  Duration
                  <input id="duration" name="duration" type="number" step="0.01" value="0" disabled />
                </label>
              </div>
            </div>

            <div>
              <p class="section-title">Fade</p>
              <div class="fade-controls">
                <div class="fade-row">
                  <label for="fadeIn">Fade In</label>
                  <input id="fade-in-range" type="range" min="0" max="5" step="0.01" value="0" />
                  <input id="fadeIn" name="fadeIn" type="number" step="0.01" value="0" />
                </div>
                <div class="fade-row">
                  <label for="fadeOut">Fade Out</label>
                  <input id="fade-out-range" type="range" min="0" max="5" step="0.01" value="0" />
                  <input id="fadeOut" name="fadeOut" type="number" step="0.01" value="0" />
                </div>
              </div>
            </div>

            <div>
              <p class="section-title">Output</p>
              <label>
                Format
                <select name="format">
                  <option value="original">Original (when possible)</option>
                  <option value="flac">FLAC (lossless)</option>
                  <option value="wav">WAV (lossless)</option>
                </select>
              </label>
            </div>

            <div class="actions">
              <button type="submit" id="render-btn" class="render-btn">
                <svg viewBox="0 0 24 24"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
                <span id="render-text">Render</span>
                <div class="progress-bar" id="render-progress"></div>
              </button>
              <button type="button" id="reset-region" class="ghost">Full Length</button>
            </div>
          </form>

          <div class="output">
            <div class="output-header">
              <div class="output-led" id="output-led"></div>
              <div id="status" class="status">Ready</div>
            </div>
            <audio id="preview" controls hidden></audio>
            <a id="download" class="download" href="#" hidden>
              <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
              Download edited audio
            </a>
          </div>
        </section>
      </main>
    </div>

    <script src="https://unpkg.com/wavesurfer.js@6/dist/wavesurfer.min.js"></script>
    <script src="https://unpkg.com/wavesurfer.js@6/dist/plugin/wavesurfer.regions.min.js"></script>
    <script>
      const form = document.getElementById('editor-form');
      const status = document.getElementById('status');
      const preview = document.getElementById('preview');
      const download = document.getElementById('download');
      const audioInput = document.getElementById('audio');
      const startInput = document.getElementById('start');
      const endInput = document.getElementById('end');
      const durationInput = document.getElementById('duration');
      const fadeInInput = document.getElementById('fadeIn');
      const fadeOutInput = document.getElementById('fadeOut');
      const fadeInRange = document.getElementById('fade-in-range');
      const fadeOutRange = document.getElementById('fade-out-range');
      const currentTimeLabel = document.getElementById('current-time');
      const totalTimeLabel = document.getElementById('total-time');
      const fileMeta = document.getElementById('file-meta');
      const trimSummary = document.getElementById('trim-summary');
      const playButton = document.getElementById('play');
      const playIcon = document.getElementById('play-icon');
      const pauseIcon = document.getElementById('pause-icon');
      const stopButton = document.getElementById('stop');
      const skipBackButton = document.getElementById('skip-back');
      const skipForwardButton = document.getElementById('skip-forward');
      const volumeInput = document.getElementById('volume');
      const zoomInput = document.getElementById('zoom');
      const resetRegionButton = document.getElementById('reset-region');
      const waveformLoading = document.getElementById('waveform-loading');
      const waveformHint = document.getElementById('waveform-hint');

      let wavesurfer = null;
      let region = null;
      let fileDuration = 0;
      let isSettingRegion = false;
      let isPlaying = false;
      const DEFAULT_BAR_WIDTH = 2;
      const DEFAULT_BAR_GAP = 1;
      const THIN_BAR_WIDTH = 1;
      const THIN_BAR_GAP = 0;

      const formatTime = (seconds) => {
        const safe = Math.max(0, seconds || 0);
        const minutes = Math.floor(safe / 60);
        const secs = Math.floor(safe % 60);
        return minutes + ':' + (secs < 10 ? '0' + secs : secs);
      };

      const formatTimePrecise = (seconds) => {
        const safe = Math.max(0, seconds || 0);
        const minutes = Math.floor(safe / 60);
        const secs = safe % 60;
        const fixed = secs.toFixed(2);
        const padded = secs < 10 ? '0' + fixed : fixed;
        return minutes + ':' + padded;
      };

      const updateTrimSummary = () => {
        if (!trimSummary || !region) {
          if (trimSummary) {
            trimSummary.textContent = 'Trim: --';
          }
          return;
        }
        const start = region.start || 0;
        const end = region.end || 0;
        const duration = Math.max(0, end - start);
        trimSummary.textContent =
          'Trim: ' + formatTimePrecise(start) +
          ' - ' + formatTimePrecise(end) +
          ' (' + duration.toFixed(2) + 's)';
      };

      const updateTimeline = () => {
        if (!wavesurfer) {
          currentTimeLabel.textContent = '0:00';
          totalTimeLabel.textContent = '0:00';
          return;
        }
        currentTimeLabel.textContent = formatTime(wavesurfer.getCurrentTime());
        totalTimeLabel.textContent = formatTime(fileDuration);
      };

      const clamp = (value, min, max) => {
        return Math.max(min, Math.min(max, value));
      };

      const seekToTime = (time) => {
        if (!wavesurfer || !fileDuration) {
          return;
        }
        const clamped = clamp(time, 0, fileDuration);
        wavesurfer.seekTo(clamped / fileDuration);
      };

      const setFadeRangeMax = (duration) => {
        const max = Math.max(0.1, duration / 2);
        fadeInRange.max = String(max);
        fadeOutRange.max = String(max);
      };

      const syncFadeRange = (sourceInput, rangeInput) => {
        const parsed = Number(sourceInput.value || 0);
        rangeInput.value = String(parsed);
      };

      const syncFadeInput = (rangeInput, targetInput) => {
        targetInput.value = rangeInput.value;
      };

      const updateInputsFromRegion = () => {
        if (!region) {
          return;
        }
        startInput.value = region.start.toFixed(2);
        endInput.value = region.end.toFixed(2);
        durationInput.value = (region.end - region.start).toFixed(2);
        setFadeRangeMax(region.end - region.start);
        updateTimeline();
        updateTrimSummary();
      };

      const updateRegionFromInputs = () => {
        if (!region || !wavesurfer) {
          return;
        }
        const start = clamp(Number(startInput.value || 0), 0, fileDuration);
        const end = clamp(Number(endInput.value || 0), start, fileDuration);
        region.update({ start: start, end: end });
        durationInput.value = (end - start).toFixed(2);
        updateTimeline();
        updateTrimSummary();
      };

      const attachRegionListeners = (target) => {
        if (!target || !target.on) {
          return;
        }
        target.on('update', () => {
          region = target;
          updateInputsFromRegion();
        });
        target.on('update-end', () => {
          region = target;
          updateInputsFromRegion();
        });
      };

      const resetRegion = () => {
        if (!wavesurfer) {
          return;
        }
        const duration = wavesurfer.getDuration();
        if (region) {
          region.remove();
        }
        isSettingRegion = true;
        region = wavesurfer.addRegion({
          start: 0,
          end: duration,
          color: 'rgba(0, 212, 170, 0.2)',
          drag: true,
          resize: true
        });
        isSettingRegion = false;
        attachRegionListeners(region);
        updateInputsFromRegion();
      };

      const initWaveform = (file) => {
        if (wavesurfer) {
          wavesurfer.destroy();
        }

        waveformLoading.classList.remove('hidden');
        waveformHint.classList.add('hidden');
        updatePlayState(false);

        wavesurfer = WaveSurfer.create({
          container: '#waveform',
          height: 160,
          waveColor: '#3d4654',
          progressColor: '#00d4aa',
          cursorColor: '#00d4aa',
          cursorWidth: 2,
          barWidth: DEFAULT_BAR_WIDTH,
          barGap: DEFAULT_BAR_GAP,
          barRadius: 2,
          responsive: true,
          plugins: [
            WaveSurfer.regions.create({})
          ]
        });

        const fileUrl = URL.createObjectURL(file);
        wavesurfer.load(fileUrl);

        wavesurfer.on('ready', () => {
          waveformLoading.classList.add('hidden');
          fileDuration = wavesurfer.getDuration();
          fileMeta.textContent = file.name + ' · ' + formatTime(fileDuration);
          wavesurfer.setVolume(Number(volumeInput.value || 1));
          zoomInput.value = '0';
          applyZoom();
          resetRegion();
          updateTimeline();
        });

        wavesurfer.on('play', () => {
          updatePlayState(true);
        });

        wavesurfer.on('pause', () => {
          updatePlayState(false);
          resetPreviewGain();
        });

        wavesurfer.on('audioprocess', () => {
          updateTimeline();
          if (region && wavesurfer.isPlaying()) {
            const now = wavesurfer.getCurrentTime();
            if (now < region.start || now > region.end) {
              wavesurfer.pause();
              seekToTime(region.start);
            }
          }
        });
        wavesurfer.on('seek', updateTimeline);
        wavesurfer.on('finish', () => {
          updateTimeline();
          updatePlayState(false);
          resetPreviewGain();
        });

        wavesurfer.on('region-created', (createdRegion) => {
          if (isSettingRegion) {
            return;
          }
          if (region && region !== createdRegion) {
            region.remove();
          }
          region = createdRegion;
          attachRegionListeners(createdRegion);
          updateInputsFromRegion();
        });

        wavesurfer.on('region-update-end', (updatedRegion) => {
          region = updatedRegion;
          attachRegionListeners(updatedRegion);
          updateInputsFromRegion();
        });
      };

      const updatePlayState = (playing) => {
        isPlaying = playing;
        playButton.classList.toggle('is-playing', playing);
        playIcon.style.display = playing ? 'none' : 'block';
        pauseIcon.style.display = playing ? 'block' : 'none';
        playButton.setAttribute('aria-label', playing ? 'Pause' : 'Play');
        playButton.setAttribute('title', playing ? 'Pause (Space)' : 'Play (Space)');
      };

      const getPreviewGain = () => {
        if (!wavesurfer || !wavesurfer.backend || !wavesurfer.backend.gainNode || !wavesurfer.backend.ac) {
          return null;
        }
        return {
          gain: wavesurfer.backend.gainNode.gain,
          context: wavesurfer.backend.ac
        };
      };

      const resetPreviewGain = () => {
        const backend = getPreviewGain();
        if (!backend) return;
        const baseVolume = Number(volumeInput.value || 1);
        const now = backend.context.currentTime;
        backend.gain.cancelScheduledValues(now);
        backend.gain.setValueAtTime(baseVolume, now);
      };

      const applyPreviewFade = (playStart, playEnd, startFromRegionStart) => {
        const backend = getPreviewGain();
        if (!backend) return;

        const baseVolume = Number(volumeInput.value || 1);
        const now = backend.context.currentTime;
        const segmentDuration = Math.max(0, playEnd - playStart);
        if (!segmentDuration) {
          resetPreviewGain();
          return;
        }

        const fadeInValue = Math.max(0, Number(fadeInInput.value || 0));
        const fadeOutValue = Math.max(0, Number(fadeOutInput.value || 0));
        const fadeIn = startFromRegionStart ? fadeInValue : 0;
        const fadeInDuration = Math.min(fadeIn, segmentDuration);
        const fadeOutDuration = Math.min(fadeOutValue, segmentDuration);

        backend.gain.cancelScheduledValues(now);
        if (fadeInDuration > 0) {
          backend.gain.setValueAtTime(0, now);
          backend.gain.linearRampToValueAtTime(baseVolume, now + fadeInDuration);
        } else {
          backend.gain.setValueAtTime(baseVolume, now);
        }

        if (fadeOutDuration > 0) {
          const fadeOutStart = Math.max(0, segmentDuration - fadeOutDuration);
          backend.gain.setValueAtTime(baseVolume, now + fadeOutStart);
          backend.gain.linearRampToValueAtTime(0, now + segmentDuration);
        }
      };

      const playTrimmed = () => {
        if (!wavesurfer || !region) {
          return;
        }
        if (wavesurfer.isPlaying()) {
          wavesurfer.pause();
          return;
        }
        const currentTime = wavesurfer.getCurrentTime();
        // 現在の位置がリージョン内にある場合は、その位置から再生を再開
        if (currentTime >= region.start && currentTime < region.end) {
          applyPreviewFade(currentTime, region.end, false);
          wavesurfer.play(currentTime, region.end);
        } else {
          // リージョン外の場合は開始位置から再生
          applyPreviewFade(region.start, region.end, true);
          wavesurfer.play(region.start, region.end);
        }
      };

      const stopPlayback = () => {
        if (wavesurfer) {
          wavesurfer.pause();
          if (region) {
            seekToTime(region.start);
          }
          updateTimeline();
          resetPreviewGain();
        }
      };

      const skipBack = () => {
        if (!wavesurfer) return;
        const newTime = Math.max(0, wavesurfer.getCurrentTime() - 5);
        seekToTime(newTime);
        updateTimeline();
      };

      const skipForward = () => {
        if (!wavesurfer) return;
        const newTime = Math.min(fileDuration, wavesurfer.getCurrentTime() + 5);
        seekToTime(newTime);
        updateTimeline();
      };

      playButton.addEventListener('click', playTrimmed);
      stopButton.addEventListener('click', stopPlayback);
      skipBackButton.addEventListener('click', skipBack);
      skipForwardButton.addEventListener('click', skipForward);

      volumeInput.addEventListener('input', () => {
        if (wavesurfer) {
          wavesurfer.setVolume(Number(volumeInput.value || 1));
        }
      });

      const setWaveformScroll = (allowScroll) => {
        if (!wavesurfer || !wavesurfer.drawer || !wavesurfer.drawer.wrapper) {
          return;
        }
        wavesurfer.drawer.wrapper.style.overflowX = allowScroll ? 'auto' : 'hidden';
        wavesurfer.drawer.wrapper.style.overflowY = 'hidden';
        if (!allowScroll) {
          wavesurfer.drawer.wrapper.scrollLeft = 0;
        }
      };

      const applyZoom = () => {
        if (!wavesurfer || !fileDuration) return;
        const zoomValue = Number(zoomInput.value || 0);
        const container = document.getElementById('waveform');
        if (!container) return;
        const styles = window.getComputedStyle(container);
        const paddingLeft = Number.parseFloat(styles.paddingLeft) || 0;
        const paddingRight = Number.parseFloat(styles.paddingRight) || 0;
        const contentWidth = Math.max(0, container.clientWidth - paddingLeft - paddingRight);
        const usableWidth = Math.max(0, contentWidth - 2);
        if (zoomValue === 0) {
          // 最小ズーム時は全体が表示されるようにする
          const preferredPxPerSec = usableWidth > 0 ? usableWidth / fileDuration : 0;
          let barWidth = DEFAULT_BAR_WIDTH;
          let barGap = DEFAULT_BAR_GAP;
          if (preferredPxPerSec > 0 && preferredPxPerSec < DEFAULT_BAR_WIDTH + DEFAULT_BAR_GAP) {
            barWidth = THIN_BAR_WIDTH;
            barGap = THIN_BAR_GAP;
          }
          let barStep = barWidth + barGap;
          let fitWidth = 0;
          if (barStep > 0 && usableWidth >= barWidth) {
            const maxBars = Math.floor((usableWidth - barWidth) / barStep) + 1;
            fitWidth = (maxBars - 1) * barStep + barWidth;
          }
          if (fitWidth <= 0 && usableWidth > 0) {
            barWidth = THIN_BAR_WIDTH;
            barGap = THIN_BAR_GAP;
            barStep = barWidth + barGap;
            if (barStep > 0 && usableWidth >= barWidth) {
              const maxBars = Math.floor((usableWidth - barWidth) / barStep) + 1;
              fitWidth = (maxBars - 1) * barStep + barWidth;
            }
          }
          const minPxPerSec = fitWidth > 0 ? fitWidth / fileDuration : 0;
          wavesurfer.params.barWidth = barWidth;
          wavesurfer.params.barGap = barGap;
          if (minPxPerSec > 0) {
            wavesurfer.zoom(minPxPerSec);
          }
          setWaveformScroll(false);
          return;
        }
        const useThinBars = zoomValue < DEFAULT_BAR_WIDTH + DEFAULT_BAR_GAP;
        wavesurfer.params.barWidth = useThinBars ? THIN_BAR_WIDTH : DEFAULT_BAR_WIDTH;
        wavesurfer.params.barGap = useThinBars ? THIN_BAR_GAP : DEFAULT_BAR_GAP;
        wavesurfer.zoom(zoomValue);
        setWaveformScroll(true);
      };

      zoomInput.addEventListener('input', applyZoom);

      window.addEventListener('resize', () => {
        if (zoomInput.value === '0') {
          applyZoom();
        }
      });

      resetRegionButton.addEventListener('click', resetRegion);

      document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') {
          return;
        }

        switch (e.code) {
          case 'Space':
            e.preventDefault();
            playTrimmed();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            skipBack();
            break;
          case 'ArrowRight':
            e.preventDefault();
            skipForward();
            break;
          case 'Escape':
            e.preventDefault();
            stopPlayback();
            break;
        }
      });

      startInput.addEventListener('input', updateRegionFromInputs);
      endInput.addEventListener('input', updateRegionFromInputs);

      fadeInInput.addEventListener('input', () => syncFadeRange(fadeInInput, fadeInRange));
      fadeOutInput.addEventListener('input', () => syncFadeRange(fadeOutInput, fadeOutRange));
      fadeInRange.addEventListener('input', () => syncFadeInput(fadeInRange, fadeInInput));
      fadeOutRange.addEventListener('input', () => syncFadeInput(fadeOutRange, fadeOutInput));

      audioInput.addEventListener('change', () => {
        const file = audioInput.files && audioInput.files[0];
        if (!file) {
          return;
        }
        initWaveform(file);
      });

      const resolveName = () => {
        const file = audioInput.files && audioInput.files[0];
        const format = form.querySelector('select[name="format"]').value;
        const original = file && file.name ? file.name : 'audio';
        const lastDot = original.lastIndexOf('.');
        const ext = lastDot > 0 ? original.slice(lastDot + 1) : '';
        if (format === 'original') {
          return ext ? 'edited.' + ext : 'edited.wav';
        }
        return 'edited.' + format;
      };

      const outputLed = document.getElementById('output-led');
      const renderBtn = document.getElementById('render-btn');
      const renderText = document.getElementById('render-text');
      const renderProgress = document.getElementById('render-progress');

      const setOutputState = (state) => {
        outputLed.classList.remove('ready', 'processing');
        if (state === 'ready') {
          outputLed.classList.add('ready');
        } else if (state === 'processing') {
          outputLed.classList.add('processing');
        }
      };

      const setRenderingState = (rendering) => {
        renderBtn.disabled = rendering;
        renderBtn.classList.toggle('is-rendering', rendering);
        renderText.textContent = rendering ? 'Rendering...' : 'Render';
        if (rendering) {
          renderProgress.style.width = '0%';
          let progress = 0;
          const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 90) progress = 90;
            renderProgress.style.width = progress + '%';
          }, 200);
          renderBtn.dataset.progressInterval = interval;
        } else {
          if (renderBtn.dataset.progressInterval) {
            clearInterval(Number(renderBtn.dataset.progressInterval));
          }
          renderProgress.style.width = '100%';
          setTimeout(() => {
            renderProgress.style.width = '0%';
          }, 300);
        }
      };

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        status.textContent = 'Rendering...';
        setOutputState('processing');
        setRenderingState(true);
        preview.hidden = true;
        download.hidden = true;

        if (region) {
          startInput.value = region.start.toFixed(2);
          endInput.value = region.end.toFixed(2);
        }

        const data = new FormData(form);

        try {
          const response = await fetch('/api/edit', {
            method: 'POST',
            body: data
          });

          if (!response.ok) {
            const text = await response.text();
            status.textContent = 'Failed: ' + text;
            setOutputState('');
            setRenderingState(false);
            return;
          }

          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          preview.src = url;
          preview.hidden = false;

          const headerName = response.headers.get('X-Output-Name');
          download.href = url;
          download.download = headerName || resolveName();
          download.hidden = false;

          status.textContent = 'Done';
          setOutputState('ready');
        } catch (err) {
          status.textContent = 'Error: ' + (err.message || 'Unknown error');
          setOutputState('');
        } finally {
          setRenderingState(false);
        }
      });
    </script>
  </body>
</html>`;

const SUPPORTED_FORMATS = ['original', 'flac', 'wav'] as const;

type OutputFormat = (typeof SUPPORTED_FORMATS)[number];

type ReadFileResult = Awaited<ReturnType<ISandbox['readFile']>>;

type EditOptions = {
  inputPath: string;
  outputPath: string;
  start: number;
  duration: number;
  filter: string;
  format: OutputFormat;
};

const MIME_BY_EXTENSION: Record<string, string> = {
  wav: 'audio/wav',
  flac: 'audio/flac',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  webm: 'audio/webm'
};

type FormDataValue = string | File;

function toNumber(value: FormDataValue | null, fallback: number): number {
  if (typeof value !== 'string' || value.trim() === '') {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeFormat(value: FormDataValue | null): OutputFormat {
  if (typeof value !== 'string') {
    return 'original';
  }
  if (value === 'flac' || value === 'wav' || value === 'original') {
    return value;
  }
  return 'original';
}

function extensionFromName(name: string): string {
  const lastDot = name.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === name.length - 1) {
    return '';
  }
  return name.slice(lastDot + 1).toLowerCase();
}

function outputExtension(format: OutputFormat, inputExt: string): string {
  if (format === 'original') {
    return inputExt || 'wav';
  }
  return format;
}

function outputMime(extension: string): string {
  return MIME_BY_EXTENSION[extension] || 'application/octet-stream';
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function readFileToBytes(result: ReadFileResult): Uint8Array {
  if (result.encoding === 'base64') {
    return base64ToUint8Array(result.content);
  }
  return new TextEncoder().encode(result.content);
}

function shellEscape(value: string): string {
  return "'" + value.split("'").join("'\"'\"'") + "'";
}

function buildFadeFilter(fadeIn: number, fadeOut: number, duration: number): string {
  const parts: string[] = [];
  if (fadeIn > 0) {
    parts.push(`afade=t=in:st=0:d=${fadeIn}`);
  }
  if (fadeOut > 0) {
    const start = Math.max(0, duration - fadeOut);
    parts.push(`afade=t=out:st=${start}:d=${fadeOut}`);
  }
  return parts.join(',');
}

function buildFfmpegCommand(options: EditOptions): string {
  const parts: string[] = ['ffmpeg', '-y'];
  if (options.start > 0) {
    parts.push('-ss', options.start.toString());
  }
  if (options.duration > 0) {
    parts.push('-t', options.duration.toString());
  }
  parts.push('-i', shellEscape(options.inputPath));
  if (options.filter) {
    parts.push('-af', shellEscape(options.filter));
  }
  if (options.format === 'original' && options.filter === '') {
    parts.push('-c', 'copy');
  } else if (options.format === 'wav') {
    parts.push('-c:a', 'pcm_s16le');
  } else if (options.format === 'flac') {
    parts.push('-c:a', 'flac');
  }
  parts.push(shellEscape(options.outputPath));
  return parts.join(' ');
}

class AudioEditor {
  // Design doc: docs/PRODUCT_CONCEPT.md
  // Related: AUDIO_EDITOR_HTML, buildFfmpegCommand(), buildFadeFilter().
  private sandbox: ISandbox;

  constructor(sandbox: ISandbox) {
    this.sandbox = sandbox;
  }

  async handleEdit(request: Request): Promise<Response> {
    const formData = await request.formData();
    const file = formData.get('audio');

    if (!(file instanceof File)) {
      return new Response('Missing audio file', { status: 400 });
    }

    const inputName = file.name || 'input';
    const inputExt = extensionFromName(inputName);
    const inputPath = `/workspace/input${inputExt ? `.${inputExt}` : ''}`;

    const inputBuffer = await file.arrayBuffer();
    const inputBase64 = arrayBufferToBase64(inputBuffer);
    await this.sandbox.writeFile(inputPath, inputBase64, { encoding: 'base64' });

    const start = Math.max(0, toNumber(formData.get('start'), 0));
    const end = Math.max(0, toNumber(formData.get('end'), 0));
    const fadeIn = Math.max(0, toNumber(formData.get('fadeIn'), 0));
    const fadeOut = Math.max(0, toNumber(formData.get('fadeOut'), 0));
    const requestedFormat = normalizeFormat(formData.get('format'));

    const duration = end > start ? end - start : 0;
    const hasFade = fadeIn > 0 || fadeOut > 0;
    const outputFormat = requestedFormat === 'original' && hasFade ? 'flac' : requestedFormat;
    const outputExt = outputExtension(outputFormat, inputExt);
    const outputPath = `/workspace/output.${outputExt}`;
    const filter = buildFadeFilter(fadeIn, fadeOut, duration);

    const command = buildFfmpegCommand({
      inputPath,
      outputPath,
      start,
      duration,
      filter,
      format: outputFormat
    });

    const result = await this.sandbox.exec(command);
    if (!result.success) {
      return Response.json(
        {
          success: false,
          output: result.stdout,
          error: result.stderr,
          exitCode: result.exitCode
        },
        { status: 500 }
      );
    }

    const outputFile = await this.sandbox.readFile(outputPath);
    const bytes = readFileToBytes(outputFile);
    const outputName = `edited.${outputExt}`;

    return new Response(bytes, {
      headers: {
        'Content-Type': outputMime(outputExt),
        'Cache-Control': 'no-store',
        'Content-Disposition': `inline; filename="${outputName}"`,
        'X-Output-Name': outputName
      }
    });
  }
}

function htmlResponse(): Response {
  return new Response(AUDIO_EDITOR_HTML, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8'
    }
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return htmlResponse();
    }

    if (request.method === 'POST' && url.pathname === '/api/edit') {
      const sandbox = getSandbox(env.Sandbox, 'audio-editor');
      const editor = new AudioEditor(sandbox);
      return editor.handleEdit(request);
    }

    return new Response('Not Found', { status: 404 });
  }
};

import { getSandbox } from '@cloudflare/sandbox';
import type { ISandbox } from '@cloudflare/sandbox';

export { Sandbox } from '@cloudflare/sandbox';

interface Env extends Cloudflare.Env {
  GEMINI_API_KEY?: string;
  GEMINI_IMAGE_MODEL?: string;
}

const AUDIO_EDITOR_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Music Video Canvas</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

      :root {
        --bg-app: #0d0d0d;
        --bg-sidebar: #18181b;
        --bg-panel: #18181b;
        --bg-canvas: #0d0d0d;
        --bg-surface: #1f1f23;
        --bg-elevated: #27272a;
        --bg-hover: #2d2d32;
        --border: #2d2d32;
        --border-subtle: #232328;
        --text-primary: #fafafa;
        --text-secondary: #a1a1aa;
        --text-muted: #71717a;
        --accent: #7c3aed;
        --accent-light: #a78bfa;
        --accent-dim: rgba(124, 58, 237, 0.15);
        --accent-hover: #8b5cf6;
        --accent-glow: rgba(124, 58, 237, 0.4);
        --gradient-1: #06b6d4;
        --gradient-2: #8b5cf6;
        --gradient-3: #ec4899;
        --success: #10b981;
        --warning: #f59e0b;
        --danger: #ef4444;
        --sidebar-width: 68px;
        --panel-width: 280px;
        --topbar-height: 56px;
      }

      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }

      body {
        font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
        color: var(--text-primary);
        background: var(--bg-app);
        height: 100vh;
        overflow: hidden;
      }

      /* ===== APP LAYOUT ===== */
      .app {
        display: grid;
        grid-template-columns: var(--sidebar-width) 1fr var(--panel-width);
        grid-template-rows: var(--topbar-height) 1fr;
        height: 100vh;
        background: var(--bg-app);
      }

      /* ===== TOP BAR ===== */
      .topbar {
        grid-column: 1 / -1;
        background: linear-gradient(180deg, rgba(24,24,27,0.98) 0%, rgba(24,24,27,0.95) 100%);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 20px;
        gap: 16px;
        border-bottom: 1px solid var(--border);
        z-index: 100;
      }

      .topbar-left {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
        color: var(--text-primary);
        transition: transform 200ms ease;
      }

      .logo:hover {
        transform: scale(1.02);
      }

      .logo-icon {
        width: 36px;
        height: 36px;
        background: linear-gradient(135deg, var(--gradient-1) 0%, var(--gradient-2) 50%, var(--gradient-3) 100%);
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px var(--accent-glow);
        position: relative;
        overflow: hidden;
      }

      .logo-icon::before {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%);
      }

      .logo-icon svg {
        width: 20px;
        height: 20px;
        fill: #fff;
        position: relative;
        z-index: 1;
      }

      .logo-text {
        font-family: "Outfit", sans-serif;
        font-weight: 700;
        font-size: 18px;
        letter-spacing: -0.03em;
        background: linear-gradient(135deg, var(--text-primary) 0%, var(--text-secondary) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .logo-text span {
        background: linear-gradient(135deg, var(--gradient-2) 0%, var(--gradient-3) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .topbar-center {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
        justify-content: center;
      }

      .file-name {
        font-size: 13px;
        font-weight: 500;
        color: var(--text-muted);
        max-width: 300px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 6px 14px;
        background: var(--bg-surface);
        border-radius: 8px;
        border: 1px solid var(--border);
        transition: all 200ms ease;
      }

      .file-name:hover {
        border-color: var(--text-muted);
        color: var(--text-secondary);
      }

      .topbar-right {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      /* ===== SIDEBAR ===== */
      .sidebar {
        grid-column: 1;
        grid-row: 2;
        background: var(--bg-sidebar);
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 16px 0;
        gap: 6px;
        border-right: 1px solid var(--border);
      }

      .sidebar-btn {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: transparent;
        border: none;
        color: var(--text-muted);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
        font-size: 9px;
        font-weight: 600;
        letter-spacing: 0.02em;
        position: relative;
      }

      .sidebar-btn svg {
        width: 22px;
        height: 22px;
        fill: currentColor;
        transition: transform 200ms ease;
      }

      .sidebar-btn:hover {
        background: var(--bg-hover);
        color: var(--text-primary);
        transform: scale(1.05);
      }

      .sidebar-btn:hover svg {
        transform: scale(1.1);
      }

      .sidebar-btn.active {
        background: linear-gradient(135deg, var(--accent-dim) 0%, rgba(139, 92, 246, 0.15) 100%);
        color: var(--accent-light);
        box-shadow: inset 0 0 0 1.5px var(--accent), 0 0 20px var(--accent-glow);
        animation: glow-pulse 2s ease-in-out infinite;
      }

      .sidebar-btn.active svg {
        filter: drop-shadow(0 0 8px var(--accent-glow));
        transform: scale(1.05);
      }

      .sidebar-divider {
        width: 28px;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--border), transparent);
        margin: 12px 0;
      }

      /* ===== MAIN CANVAS AREA ===== */
      .canvas-area {
        grid-column: 2;
        grid-row: 2;
        background: var(--bg-canvas);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        position: relative;
      }

      .canvas-area::before {
        content: "";
        position: absolute;
        inset: 0;
        background:
          radial-gradient(ellipse 80% 50% at 50% 0%, rgba(124, 58, 237, 0.08) 0%, transparent 50%),
          radial-gradient(ellipse 60% 40% at 100% 100%, rgba(6, 182, 212, 0.05) 0%, transparent 50%);
        pointer-events: none;
      }

      .canvas-toolbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 20px;
        background: rgba(24, 24, 27, 0.6);
        backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--border);
        gap: 16px;
        flex-shrink: 0;
        position: relative;
        z-index: 10;
      }

      .transport-controls {
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .time-display {
        font-family: "JetBrains Mono", monospace;
        font-size: 12px;
        color: var(--text-secondary);
        background: var(--bg-surface);
        padding: 8px 14px;
        border-radius: 8px;
        border: 1px solid var(--border);
      }

      .time-display .current {
        color: var(--accent-light);
        font-weight: 600;
      }

      .zoom-control {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 11px;
        font-weight: 500;
        color: var(--text-muted);
      }

      .volume-control {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .volume-control svg {
        width: 18px;
        height: 18px;
        fill: var(--text-muted);
      }

      .canvas-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding: 16px 20px;
        gap: 12px;
        overflow: hidden;
        position: relative;
        z-index: 1;
      }

      .waveform-container {
        display: block;
      }

      .waveform-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .waveform-label {
        font-family: "Outfit", sans-serif;
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-muted);
        display: flex;
        align-items: center;
        gap: 6px;
      }

      .waveform-label::before {
        content: "";
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--gradient-1), var(--gradient-2));
        box-shadow: 0 0 6px var(--accent-glow);
      }

      .trim-badge {
        font-family: "JetBrains Mono", monospace;
        font-size: 10px;
        font-weight: 500;
        color: var(--accent-light);
        background: var(--accent-dim);
        padding: 4px 10px;
        border-radius: 12px;
        border: 1px solid rgba(124, 58, 237, 0.3);
      }

      #waveform {
        flex: 1;
        min-height: 60px;
        max-height: 80px;
        background: linear-gradient(180deg, var(--bg-elevated) 0%, rgba(39, 39, 42, 0.5) 100%);
        border-radius: 8px;
        position: relative;
        cursor: crosshair;
        border: 1px solid var(--border);
        overflow: hidden;
      }

      #waveform.is-drop-target {
        border-color: var(--accent);
        box-shadow: 0 0 0 1px var(--accent), 0 0 20px var(--accent-glow);
      }

      #waveform::before {
        content: "";
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(
          90deg,
          transparent,
          transparent 59px,
          rgba(113, 113, 122, 0.1) 59px,
          rgba(113, 113, 122, 0.1) 60px
        );
        pointer-events: none;
      }

      .waveform-loading {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-elevated);
        border-radius: 12px;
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
        animation: spin 0.7s linear infinite;
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      @keyframes glow-pulse {
        0%, 100% { box-shadow: 0 0 8px var(--accent-glow); }
        50% { box-shadow: 0 0 20px var(--accent-glow), 0 0 30px rgba(139, 92, 246, 0.2); }
      }

      .waveform-hint {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: var(--text-muted);
        font-size: 14px;
        pointer-events: none;
        gap: 12px;
      }

      .waveform-hint::before {
        content: "";
        width: 48px;
        height: 48px;
        border: 2px dashed var(--border);
        border-radius: 12px;
        background: var(--bg-surface);
      }

      .waveform-hint.hidden {
        display: none;
      }

      /* Video Preview - Main Canvas */
      .preview-container {
        flex: 1;
        background: linear-gradient(180deg, var(--bg-surface) 0%, rgba(31, 31, 35, 0.6) 100%);
        border-radius: 16px;
        padding: 12px 16px;
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        position: relative;
        overflow: hidden;
        min-height: 200px;
      }

      .preview-container::before {
        content: "";
        position: absolute;
        inset: -1px;
        background: linear-gradient(135deg, var(--gradient-2) 0%, var(--gradient-3) 50%, var(--gradient-1) 100%);
        opacity: 0.05;
        transition: opacity 300ms ease;
        border-radius: 17px;
        z-index: -1;
      }

      .preview-container:hover::before {
        opacity: 0.1;
      }

      .preview-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }

      .preview-label {
        font-family: "Outfit", sans-serif;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--text-secondary);
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .preview-label::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--gradient-3), var(--gradient-2));
        box-shadow: 0 0 8px rgba(236, 72, 153, 0.5);
      }

      .preview-viewport {
        flex: 1;
        background: linear-gradient(180deg, #000 0%, #0a0a0a 100%);
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        border: 1px solid var(--border);
        position: relative;
        aspect-ratio: var(--preview-aspect, 16 / 9);
      }

      .preview-viewport::before {
        content: "";
        position: absolute;
        inset: 0;
        background:
          linear-gradient(45deg, transparent 48%, rgba(255,255,255,0.02) 50%, transparent 52%),
          linear-gradient(-45deg, transparent 48%, rgba(255,255,255,0.02) 50%, transparent 52%);
        background-size: 20px 20px;
        pointer-events: none;
      }

      .preview-viewport video,
      .preview-viewport canvas {
        width: 100%;
        height: 100%;
        position: relative;
        z-index: 1;
      }

      .preview-viewport video {
        object-fit: contain;
      }

      .preview-viewport canvas {
        display: block;
        cursor: grab;
        touch-action: none;
      }

      .preview-viewport canvas:active {
        cursor: grabbing;
      }

      .preview-placeholder {
        color: var(--text-muted);
        font-size: 14px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 40px;
      }

      .preview-placeholder svg {
        width: 64px;
        height: 64px;
        fill: var(--text-muted);
        opacity: 0.2;
      }

      /* ===== RIGHT PANEL ===== */
      .right-panel {
        grid-column: 3;
        grid-row: 2;
        background: var(--bg-panel);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-left: 1px solid var(--border);
      }

      .segment-inspector {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .segment-inspector .input-row {
        align-items: center;
      }

      .segment-inspector .note {
        margin-top: 6px;
      }

      .panel-content {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
      }

      .timeline-segment.selected {
        box-shadow:
          0 0 0 2px rgba(124, 58, 237, 0.8),
          0 10px 22px rgba(124, 58, 237, 0.25);
      }

      .panel-section {
        margin-bottom: 20px;
      }

      .panel-section:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 11px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .section-title svg {
        width: 14px;
        height: 14px;
        fill: currentColor;
      }

      /* Form Controls */
      label {
        display: block;
        font-size: 12px;
        font-weight: 500;
        color: var(--text-secondary);
        margin-bottom: 6px;
      }

      input,
      select,
      textarea {
        font-family: inherit;
        width: 100%;
        padding: 8px 10px;
        border-radius: 6px;
        border: 1px solid var(--border);
        background: var(--bg-surface);
        color: var(--text-primary);
        font-size: 13px;
        transition: border-color 150ms ease;
      }

      input:focus,
      select:focus,
      textarea:focus {
        outline: none;
        border-color: var(--accent);
      }

      input[type="number"] {
        font-family: "JetBrains Mono", monospace;
      }

      input[type="file"] {
        padding: 10px;
        cursor: pointer;
        border-style: dashed;
      }

      input[type="file"]:hover {
        border-color: var(--accent);
      }

      input[type="file"]::file-selector-button {
        font-family: "Inter", sans-serif;
        font-size: 11px;
        font-weight: 600;
        padding: 4px 10px;
        margin-right: 10px;
        border: none;
        border-radius: 4px;
        background: var(--accent);
        color: #fff;
        cursor: pointer;
      }

      input[type="range"] {
        -webkit-appearance: none;
        appearance: none;
        height: 4px;
        background: var(--bg-elevated);
        border-radius: 2px;
        border: none;
        padding: 0;
      }

      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        background: var(--accent);
        border-radius: 50%;
        cursor: pointer;
      }

      input[type="range"]::-moz-range-thumb {
        width: 12px;
        height: 12px;
        background: var(--accent);
        border-radius: 50%;
        cursor: pointer;
        border: none;
      }

      select {
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237d7d7d' stroke-width='2'%3E%3Cpolyline points='6,9 12,15 18,9'/%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 10px center;
        padding-right: 32px;
      }

      textarea {
        resize: vertical;
        min-height: 64px;
      }

      .input-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 12px;
      }

      .input-group {
        margin-bottom: 12px;
      }

      .input-group.is-drop-target input[type="file"] {
        border-color: var(--accent);
        box-shadow: 0 0 0 1px var(--accent), 0 0 14px var(--accent-glow);
      }

      .fade-control {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }

      .fade-control label {
        width: 60px;
        margin-bottom: 0;
        font-size: 11px;
      }

      .fade-control input[type="range"] {
        flex: 1;
      }

      .fade-control input[type="number"] {
        width: 56px;
        padding: 4px 6px;
        font-size: 11px;
      }

      /* Buttons */
      button {
        font-family: inherit;
        border: none;
        padding: 8px 14px;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: all 150ms ease;
      }

      button svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
      }

      .btn-primary {
        background: linear-gradient(135deg, var(--accent) 0%, var(--accent-light) 100%);
        color: #fff;
        box-shadow: 0 2px 8px var(--accent-glow);
        border: none;
      }

      .btn-primary:hover {
        background: linear-gradient(135deg, var(--accent-hover) 0%, var(--accent-light) 100%);
        box-shadow: 0 4px 16px var(--accent-glow);
        transform: translateY(-1px);
      }

      .btn-secondary {
        background: var(--bg-surface);
        color: var(--text-primary);
        border: 1px solid var(--border);
      }

      .btn-secondary:hover {
        background: var(--bg-hover);
        border-color: var(--text-muted);
      }

      .btn-ghost {
        background: transparent;
        color: var(--text-secondary);
      }

      .btn-ghost:hover {
        background: var(--bg-surface);
        color: var(--text-primary);
      }

      .btn-icon {
        width: 36px;
        height: 36px;
        padding: 0;
        background: var(--bg-surface);
        color: var(--text-secondary);
        border: 1px solid var(--border);
        border-radius: 10px;
      }

      .btn-icon:hover {
        background: var(--bg-hover);
        color: var(--text-primary);
        transform: scale(1.05);
      }

      .btn-icon.active {
        background: var(--accent-dim);
        color: var(--accent-light);
        border-color: var(--accent);
        box-shadow: 0 0 12px var(--accent-glow);
      }

      .btn-icon svg {
        width: 18px;
        height: 18px;
      }

      .play-btn {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: linear-gradient(135deg, var(--gradient-2) 0%, var(--gradient-3) 100%);
        color: #fff;
        border: none;
        box-shadow: 0 4px 16px var(--accent-glow);
        transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
      }

      .play-btn:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 24px var(--accent-glow);
      }

      .play-btn.is-playing {
        background: linear-gradient(135deg, var(--warning) 0%, var(--danger) 100%);
        box-shadow: 0 4px 16px rgba(245, 158, 11, 0.4);
      }

      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .btn-full {
        width: 100%;
      }

      .render-btn {
        position: relative;
        overflow: hidden;
      }

      .render-btn .progress-bar {
        position: absolute;
        left: 0;
        bottom: 0;
        height: 2px;
        background: rgba(255,255,255,0.3);
        width: 0;
        transition: width 100ms ease;
      }

      .render-btn.is-rendering {
        background: var(--warning);
      }

      /* Image Library */
      .image-library-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
      }

      .image-library-grid.is-drop-target {
        outline: 2px dashed var(--accent);
        outline-offset: 6px;
        border-radius: 12px;
      }

      .image-card {
        aspect-ratio: 1;
        border-radius: 10px;
        overflow: hidden;
        cursor: pointer;
        border: 2px solid transparent;
        transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        background: var(--bg-surface);
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      }

      .image-card[draggable="true"] {
        cursor: grab;
      }

      .image-card.is-dragging {
        opacity: 0.55;
      }

      .image-card:hover {
        border-color: var(--accent);
        transform: scale(1.03);
        box-shadow: 0 4px 16px rgba(0,0,0,0.3), 0 0 12px var(--accent-glow);
      }

      .image-card.selected {
        border-color: var(--accent);
        box-shadow: 0 0 0 2px var(--accent-dim), 0 0 16px var(--accent-glow);
      }

      .image-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 200ms ease;
      }

      .image-card:hover img {
        transform: scale(1.05);
      }

      .image-card .image-label {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 6px 8px;
        background: linear-gradient(transparent, rgba(0,0,0,0.8));
        font-size: 9px;
        font-weight: 600;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .upload-tile {
        aspect-ratio: 1;
        border: 2px dashed var(--border);
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        color: var(--text-muted);
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
        background: linear-gradient(135deg, transparent 0%, rgba(124,58,237,0.02) 100%);
        transition: all 200ms cubic-bezier(0.4, 0, 0.2, 1);
      }

      .upload-tile:hover {
        border-color: var(--accent);
        color: var(--accent-light);
        background: linear-gradient(135deg, var(--accent-dim) 0%, rgba(139, 92, 246, 0.1) 100%);
        transform: scale(1.02);
        box-shadow: 0 0 16px var(--accent-glow);
      }

      .upload-tile svg {
        width: 24px;
        height: 24px;
        transition: transform 200ms ease;
      }

      .upload-tile:hover svg {
        transform: scale(1.1);
      }

      /* AI Panel */
      .ai-panel {
        background: var(--bg-surface);
        border-radius: 8px;
        padding: 12px;
        margin-top: 12px;
      }

      .ai-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 8px;
      }

      /* Output Section */
      .output-section {
        background: var(--bg-surface);
        border-radius: 8px;
        padding: 12px;
        margin-top: 12px;
      }

      .output-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
      }

      .output-led {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--text-muted);
      }

      .output-led.ready {
        background: var(--success);
      }

      .output-led.processing {
        background: var(--warning);
        animation: pulse 0.5s ease-in-out infinite;
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }

      .status {
        font-size: 12px;
        color: var(--text-secondary);
      }

      audio {
        width: 100%;
        height: 32px;
        border-radius: 4px;
        margin-top: 8px;
      }

      a.download {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--accent);
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
        margin-top: 8px;
      }

      a.download:hover {
        text-decoration: underline;
      }

      a.download svg {
        width: 14px;
        height: 14px;
        fill: currentColor;
      }

      /* ===== TIMELINE ===== */
      .timeline-container {
        background: linear-gradient(180deg, var(--bg-surface) 0%, rgba(31, 31, 35, 0.8) 100%);
        border-radius: 12px;
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        padding: 10px 14px 12px;
        gap: 8px;
        flex-shrink: 0;
      }

      .timeline-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .timeline-label {
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--text-muted);
        white-space: nowrap;
      }

      .timeline-duration {
        font-family: "JetBrains Mono", monospace;
        font-size: 10px;
        color: var(--text-muted);
        white-space: nowrap;
      }

      .timeline-actions {
        display: flex;
        gap: 4px;
      }

      .timeline-tracks {
        flex: 1;
        display: flex;
        flex-direction: column;
        background: linear-gradient(180deg, var(--bg-surface) 0%, var(--bg-elevated) 100%);
        border-radius: 10px;
        border: 1px solid var(--border);
        box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
        position: relative;
        min-height: 100px;
      }

      .timeline-ruler {
        height: 20px;
        background: var(--bg-elevated);
        border-bottom: 1px solid var(--border);
        display: flex;
        align-items: flex-end;
        position: relative;
        flex-shrink: 0;
        padding-left: 50px;
        padding: 0 4px;
        font-family: "JetBrains Mono", monospace;
        font-size: 8px;
        color: var(--text-muted);
      }

      .timeline-body {
        flex: 1;
        display: flex;
        flex-direction: column;
        position: relative;
      }

      .timeline-track {
        position: relative;
        display: flex;
        align-items: center;
      }

      .timeline-track-label {
        width: 50px;
        font-size: 9px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.02em;
        color: var(--text-muted);
        padding: 0 8px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 4px;
      }

      .timeline-track-label svg {
        width: 12px;
        height: 12px;
        fill: currentColor;
        opacity: 0.6;
      }

      .timeline-track-content {
        flex: 1;
        position: relative;
        height: 100%;
        margin: 2px 4px 2px 0;
      }

      .track-image {
        height: 44px;
        background: rgba(139, 92, 246, 0.05);
        border-bottom: 1px solid var(--border-subtle);
      }

      .track-audio {
        height: 36px;
        background: rgba(6, 182, 212, 0.1);
        border-top: 1px solid var(--border-subtle);
      }

      .timeline-segments {
        position: absolute;
        inset: 2px;
      }

      .timeline-segments.is-drop-target {
        outline: 2px dashed var(--accent-light);
        outline-offset: -2px;
        border-radius: 8px;
      }

      .timeline-waveform-mini {
        width: 100%;
        height: 100%;
        display: block;
      }

      .timeline-playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50px;
        width: 2px;
        background: linear-gradient(180deg, var(--gradient-3) 0%, var(--accent) 100%);
        z-index: 20;
        box-shadow: 0 0 8px var(--accent-glow), 0 0 16px rgba(236, 72, 153, 0.3);
        pointer-events: none;
        transform: translateX(0);
        transition: left 0.05s linear;
      }

      .timeline-playhead::before {
        content: "";
        position: absolute;
        top: -4px;
        left: -4px;
        width: 10px;
        height: 10px;
        background: linear-gradient(135deg, var(--gradient-3) 0%, var(--accent) 100%);
        border-radius: 2px;
        transform: rotate(45deg);
        box-shadow: 0 0 8px var(--accent-glow);
      }

      .timeline-segment {
        position: absolute;
        height: 100%;
        border-radius: 8px;
        overflow: hidden;
        cursor: grab;
        user-select: none;
        border: 2px solid transparent;
        transition: all 150ms ease;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      }

      .timeline-segment:hover {
        border-color: var(--accent);
        transform: scale(1.02);
        box-shadow: 0 4px 12px rgba(0,0,0,0.4), 0 0 12px var(--accent-glow);
        z-index: 5;
      }

      .timeline-segment.is-dragging {
        cursor: grabbing;
        opacity: 0.9;
        border-color: var(--accent);
        transform: scale(1.03);
        box-shadow: 0 6px 20px rgba(0,0,0,0.5), 0 0 20px var(--accent-glow);
        z-index: 10;
      }

      .timeline-segment .segment-thumb {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        background-color: var(--accent-dim);
      }

      .timeline-segment .segment-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%);
        display: flex;
        align-items: flex-end;
        padding: 4px;
      }

      .segment-label {
        font-size: 9px;
        font-weight: 600;
        color: #fff;
        text-shadow: 0 1px 2px rgba(0,0,0,0.5);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        pointer-events: none;
      }

      .segment-handle {
        position: absolute;
        top: 0;
        width: 8px;
        height: 100%;
        background: rgba(139, 61, 255, 0.8);
        cursor: ew-resize;
        opacity: 0;
        transition: opacity 150ms ease;
      }

      .timeline-segment:hover .segment-handle {
        opacity: 1;
      }

      .segment-handle.left {
        left: 0;
        border-radius: 6px 0 0 6px;
      }

      .segment-handle.right {
        right: 0;
        border-radius: 0 6px 6px 0;
      }

      /* WaveSurfer overrides */
      .wavesurfer-region {
        border-radius: 4px;
      }

      .wavesurfer-handle {
        width: 10px !important;
        background: var(--accent) !important;
        border-radius: 3px !important;
        opacity: 0.9 !important;
        cursor: ew-resize !important;
      }

      .wavesurfer-handle:hover {
        opacity: 1 !important;
      }

      /* Video output in panel */
      .video-output video {
        width: 100%;
        border-radius: 8px;
        background: #000;
        margin-top: 8px;
      }

      /* Responsive */
      @media (max-width: 1024px) {
        .app {
          grid-template-columns: var(--sidebar-width) 1fr;
        }
        .right-panel {
          display: none;
        }
      }

      @media (max-width: 768px) {
        .app {
          grid-template-columns: 1fr;
          grid-template-rows: var(--topbar-height) 1fr;
        }
        .sidebar {
          display: none;
        }
        .topbar-center {
          display: none;
        }
      }

      /* Hidden utility */
      .hidden {
        display: none !important;
      }

      /* Note/hint text */
      .note {
        font-size: 11px;
        color: var(--text-muted);
        padding: 8px;
        background: var(--bg-surface);
        border-radius: 4px;
        border-left: 2px solid var(--border);
      }

      #trim-summary {
        border-left-color: var(--accent);
        background: var(--accent-dim);
        font-family: "JetBrains Mono", monospace;
        color: var(--accent);
      }
    </style>
  </head>
  <body>
    <div class="app">
      <!-- Top Bar -->
      <header class="topbar">
        <div class="topbar-left">
          <a href="#" class="logo">
            <div class="logo-icon">
              <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
            </div>
            <span class="logo-text">MV<span>Canvas</span></span>
          </a>
        </div>
        <div class="topbar-center">
          <span class="file-name" id="file-meta">No file loaded</span>
        </div>
        <div class="topbar-right">
          <button type="button" id="render-btn" class="btn-primary render-btn">
            <svg viewBox="0 0 24 24"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
            <span id="render-text">Export Audio</span>
            <div class="progress-bar" id="render-progress"></div>
          </button>
          <button type="submit" form="video-form" id="video-render-btn" class="btn-primary render-btn">
            <svg viewBox="0 0 24 24"><path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z"/></svg>
            <span id="video-render-text">Export Video</span>
            <div class="progress-bar" id="video-render-progress"></div>
          </button>
        </div>
      </header>

      <!-- Left Sidebar -->
      <nav class="sidebar">
        <button type="button" class="sidebar-btn active" data-panel="audio" title="Audio">
          <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
          <span>Audio</span>
        </button>
        <button type="button" class="sidebar-btn" data-panel="images" title="Images">
          <svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
          <span>Images</span>
        </button>
        <button type="button" class="sidebar-btn" data-panel="ai" title="AI Generate">
          <svg viewBox="0 0 24 24"><path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"/></svg>
          <span>AI</span>
        </button>
        <div class="sidebar-divider"></div>
        <button type="button" class="sidebar-btn" data-panel="settings" title="Settings">
          <svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
          <span>Settings</span>
        </button>
      </nav>

      <!-- Main Canvas Area -->
      <main class="canvas-area">
        <div class="canvas-toolbar">
          <div class="transport-controls">
            <button type="button" id="skip-back" class="btn-icon" aria-label="Skip back 5s" title="Skip back 5s">
              <svg viewBox="0 0 24 24"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
            </button>
            <button type="button" id="play" class="play-btn" aria-label="Play/Pause" title="Play (Space)">
              <svg id="play-icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              <svg id="pause-icon" viewBox="0 0 24 24" style="display:none"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            </button>
            <button type="button" id="stop" class="btn-icon" aria-label="Stop" title="Stop">
              <svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12"/></svg>
            </button>
            <button type="button" id="skip-forward" class="btn-icon" aria-label="Skip forward 5s" title="Skip forward 5s">
              <svg viewBox="0 0 24 24"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
            </button>
          </div>
          <div class="time-display">
            <span class="current" id="current-time">0:00</span> / <span id="total-time">0:00</span>
          </div>
          <div class="volume-control">
            <svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
            <input type="range" id="volume" min="0" max="1" step="0.01" value="1" aria-label="Volume" />
          </div>
          <div class="zoom-control">
            <span>Zoom</span>
            <input id="zoom" type="range" min="0" max="200" value="0" aria-label="Zoom" />
          </div>
        </div>

        <div class="canvas-content">
          <!-- Video Preview Section (Main) -->
          <div class="preview-container">
            <div class="preview-header">
              <span class="preview-label">Preview</span>
            </div>
            <div class="preview-viewport">
              <canvas id="preview-canvas" aria-label="Preview" hidden></canvas>
              <video id="video-preview" controls hidden></video>
              <div class="preview-placeholder" id="preview-placeholder">
                <svg viewBox="0 0 24 24"><path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z"/></svg>
                <div>Add images and play audio</div>
              </div>
            </div>
          </div>

          <!-- Timeline -->
          <div class="timeline-container" id="timeline-container">
            <div class="timeline-header">
              <span class="timeline-label">Timeline</span>
              <span class="timeline-duration" id="timeline-duration">0.00s</span>
              <div class="timeline-actions">
                <button type="button" id="add-segment" class="btn-icon" title="Add Segment">
                  <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                </button>
                <button type="button" id="clear-segments" class="btn-icon" title="Clear All">
                  <svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                </button>
              </div>
            </div>
            <div class="timeline-tracks" id="timeline-tracks">
              <div class="timeline-ruler" id="timeline-ruler"></div>
              <div class="timeline-body">
                <!-- Image Track -->
                <div class="timeline-track track-image">
                  <div class="timeline-track-label">
                    <svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
                    Image
                  </div>
                  <div class="timeline-track-content">
                    <div class="timeline-segments" id="timeline-segments"></div>
                  </div>
                </div>
                <!-- Audio Track -->
                <div class="timeline-track track-audio">
                  <div class="timeline-track-label">
                    <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
                    Audio
                  </div>
                  <div class="timeline-track-content">
                    <canvas id="timeline-waveform" class="timeline-waveform-mini"></canvas>
                  </div>
                </div>
                <!-- Playhead spans both tracks -->
                <div class="timeline-playhead" id="timeline-playhead"></div>
              </div>
            </div>
          </div>

          <!-- Hidden Waveform for trim functionality -->
          <div class="waveform-container">
            <div id="waveform">
              <div class="waveform-loading hidden" id="waveform-loading">
                <div class="loader"></div>
              </div>
              <div class="waveform-hint" id="waveform-hint">Drop audio file</div>
            </div>
          </div>
          <span class="trim-badge hidden" id="trim-summary">Trim: --</span>
        </div>
      </main>

      <!-- Right Panel -->
      <aside class="right-panel">
        <div class="panel-content">
          <!-- Edit Tab Content -->
          <form id="editor-form">
            <div class="panel-section" data-section="audio">
              <div class="section-title">
                <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>
                Audio Source
              </div>
              <div class="input-group">
                <input id="audio" name="audio" type="file" accept="audio/*" />
              </div>
            </div>

            <div class="panel-section" data-section="audio">
              <div class="section-title">
                <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5z"/></svg>
                Trim Range
              </div>
              <div class="input-row">
                <div class="input-group">
                  <label>Start (s)</label>
                  <input id="start" name="start" type="number" step="0.01" value="0" />
                </div>
                <div class="input-group">
                  <label>End (s)</label>
                  <input id="end" name="end" type="number" step="0.01" value="0" />
                </div>
              </div>
              <div class="input-group">
                <label>Duration</label>
                <input id="duration" name="duration" type="number" step="0.01" value="0" disabled />
              </div>
              <button type="button" id="reset-region" class="btn-secondary btn-full">Reset to Full Length</button>
            </div>

            <div class="panel-section" data-section="audio">
              <div class="section-title">
                <svg viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z"/></svg>
                Fade Effects
              </div>
              <div class="fade-control">
                <label>Fade In</label>
                <input id="fade-in-range" type="range" min="0" max="5" step="0.01" value="0" />
                <input id="fadeIn" name="fadeIn" type="number" step="0.01" value="0" />
              </div>
              <div class="fade-control">
                <label>Fade Out</label>
                <input id="fade-out-range" type="range" min="0" max="5" step="0.01" value="0" />
                <input id="fadeOut" name="fadeOut" type="number" step="0.01" value="0" />
              </div>
            </div>

            <div class="panel-section" data-section="audio">
              <div class="section-title">
                <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
                Audio Format
              </div>
              <div class="input-group">
                <select name="format">
                  <option value="m4a">M4A (AAC)</option>
                </select>
              </div>
            </div>
          </form>

          <!-- Audio Output -->
          <div class="output-section" data-section="audio">
            <div class="output-header">
              <div class="output-led" id="output-led"></div>
              <span class="status" id="status">Ready</span>
            </div>
            <audio id="preview" controls hidden></audio>
            <a id="download" class="download" href="#" hidden>
              <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
              Download audio
            </a>
          </div>

          <!-- Image Library -->
          <div class="panel-section" data-section="images">
            <div class="section-title">
              <svg viewBox="0 0 24 24"><path d="M3 5h18v14H3V5zm2 2v10h14V7H5zm2 2h4v2H7V9zm6 0h4v2h-4V9z"/></svg>
              Selected Segment
            </div>
            <div class="segment-inspector">
              <div class="input-group">
                <label>Fit</label>
                <select id="segment-fit" disabled>
                  <option value="cover">Cover</option>
                  <option value="contain">Contain</option>
                </select>
              </div>
              <div class="input-group">
                <label>Zoom</label>
                <input id="segment-zoom" type="range" min="1" max="3" step="0.01" value="1" disabled />
                <input id="segment-zoom-number" type="number" min="1" max="3" step="0.01" value="1" disabled />
              </div>
              <div class="input-row">
                <div class="input-group">
                  <label>Position X</label>
                  <input id="segment-pos-x" type="range" min="-100" max="100" step="1" value="0" disabled />
                </div>
                <div class="input-group">
                  <label>Position Y</label>
                  <input id="segment-pos-y" type="range" min="-100" max="100" step="1" value="0" disabled />
                </div>
              </div>
              <button type="button" id="segment-reset" class="btn-secondary btn-full" disabled>Reset</button>
              <div class="note" id="segment-empty">Select a segment to edit.</div>
            </div>
          </div>

          <div class="panel-section" data-section="images">
            <div class="section-title">
              <svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
              Image Library
            </div>
            <input id="image-upload" type="file" accept="image/*" multiple hidden />
            <div class="image-library-grid" id="image-library">
              <button type="button" id="image-upload-btn" class="upload-tile">
                <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
                Add
              </button>
            </div>
          </div>

          <!-- AI Image Generation -->
          <div class="panel-section" data-section="ai">
            <div class="section-title">
              <svg viewBox="0 0 24 24"><path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9z"/></svg>
              AI Image
            </div>
            <div class="ai-panel">
              <div class="input-group">
                <textarea id="image-prompt" rows="2" placeholder="Describe the scene..."></textarea>
              </div>
              <div class="ai-actions">
                <button type="button" id="generate-image" class="btn-secondary">Generate</button>
                <button type="button" id="edit-image" class="btn-ghost">Edit</button>
              </div>
              <div class="note" id="image-status">AI-generated images appear in library</div>
            </div>
          </div>

          <!-- Video Settings -->
          <form id="video-form">
            <div class="panel-section" data-section="settings">
              <div class="section-title">
                <svg viewBox="0 0 24 24"><path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z"/></svg>
                Video Settings
              </div>
              <div class="input-row">
                <div class="input-group">
                  <label>Resolution</label>
                  <select id="video-resolution" name="resolution">
                    <option value="1080x1920">1080x1920</option>
                    <option value="1920x1080">1920x1080</option>
                    <option value="1080x1080">1080x1080</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div class="input-group">
                  <label>FPS</label>
                  <select id="video-fps" name="fps">
                    <option value="30">30</option>
                    <option value="24">24</option>
                    <option value="60">60</option>
                  </select>
                </div>
              </div>
              <div class="input-group">
                <label>Timeline Fit</label>
                <select id="timeline-fit" name="timelineFit">
                  <option value="extend_last">Extend last image</option>
                  <option value="fill_black">Fill gaps with black</option>
                  <option value="error">Require full coverage</option>
                </select>
              </div>
              <div class="input-row">
                <div class="input-group">
                  <label>Custom Width</label>
                  <input id="resolution-width" name="resolutionWidth" type="number" min="64" step="1" value="1080" disabled />
                </div>
                <div class="input-group">
                  <label>Custom Height</label>
                  <input id="resolution-height" name="resolutionHeight" type="number" min="64" step="1" value="1920" disabled />
                </div>
              </div>
            </div>
          </form>

          <!-- Video Output -->
          <div class="output-section video-output" data-section="settings">
            <div class="output-header">
              <div class="output-led" id="video-output-led"></div>
              <span class="status" id="video-status">Ready</span>
            </div>
            <a id="video-download" class="download" href="#" hidden>
              <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
              Download video
            </a>
          </div>
        </div>
      </aside>

    </div>

    <!-- Hidden engine status for JS compatibility -->
    <div id="engine-status" hidden></div>

    <script src="https://unpkg.com/wavesurfer.js@6/dist/wavesurfer.min.js"></script>
    <script src="https://unpkg.com/wavesurfer.js@6/dist/plugin/wavesurfer.regions.min.js"></script>
    <script type="module">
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
      const waveformRoot = document.getElementById('waveform');
      const audioInputGroup = audioInput ? audioInput.closest('.input-group') : null;
      const videoForm = document.getElementById('video-form');
      const videoStatus = document.getElementById('video-status');
      const videoPreview = document.getElementById('video-preview');
      const previewCanvas = document.getElementById('preview-canvas');
      const previewPlaceholder = document.getElementById('preview-placeholder');
      const previewViewport = document.querySelector('.preview-viewport');
      const previewPlaceholderText = previewPlaceholder ? previewPlaceholder.querySelector('div') : null;
      const videoDownload = document.getElementById('video-download');
      const videoOutputLed = document.getElementById('video-output-led');
      const videoRenderBtn = document.getElementById('video-render-btn');
      const videoRenderText = document.getElementById('video-render-text');
      const videoRenderProgress = document.getElementById('video-render-progress');
      const imageUploadInput = document.getElementById('image-upload');
      const imageUploadBtn = document.getElementById('image-upload-btn');
      const imageLibraryGrid = document.getElementById('image-library');
      const imagePrompt = document.getElementById('image-prompt');
      const generateImageBtn = document.getElementById('generate-image');
      const editImageBtn = document.getElementById('edit-image');
      const imageStatus = document.getElementById('image-status');
      const timelineTracks = document.getElementById('timeline-tracks');
      const timelineSegments = document.getElementById('timeline-segments');
      const timelineDuration = document.getElementById('timeline-duration');
      const timelinePlayhead = document.getElementById('timeline-playhead');
      const timelineWaveformCanvas = document.getElementById('timeline-waveform');
      const addSegmentBtn = document.getElementById('add-segment');
      const clearSegmentsBtn = document.getElementById('clear-segments');
      const videoResolution = document.getElementById('video-resolution');
      const resolutionWidthInput = document.getElementById('resolution-width');
      const resolutionHeightInput = document.getElementById('resolution-height');
      const videoFps = document.getElementById('video-fps');
      const timelineFit = document.getElementById('timeline-fit');
      const syncTrimBtn = document.getElementById('sync-trim');
      const segmentFitInput = document.getElementById('segment-fit');
      const segmentZoomInput = document.getElementById('segment-zoom');
      const segmentZoomNumber = document.getElementById('segment-zoom-number');
      const segmentPosXInput = document.getElementById('segment-pos-x');
      const segmentPosYInput = document.getElementById('segment-pos-y');
      const segmentResetBtn = document.getElementById('segment-reset');
      const segmentEmptyNote = document.getElementById('segment-empty');

      let wavesurfer = null;
      let region = null;
      let fileDuration = 0;
      let isSettingRegion = false;
      let isPlaying = false;
      let imageLibrary = [];
      let segments = [];
      let selectedImageId = null;
      let selectedSegmentId = null;
      let dragState = null;
      let previewDrag = null;
      const DEFAULT_BAR_WIDTH = 2;
      const DEFAULT_BAR_GAP = 1;
      const THIN_BAR_WIDTH = 1;
      const THIN_BAR_GAP = 0;
      const MIN_SEGMENT_DURATION = 0.2;
      const DEFAULT_SEGMENT_DURATION = 2;
      const IMAGE_DRAG_MIME = 'application/x-audio-editor-image-id';
      const AUDIO_MIME = 'audio/mp4';
      const VIDEO_MIME = 'video/mp4';
      const PROJECT_STATE_VERSION = 1;
      const PROJECT_STATE_DIR = 'state';
      const PROJECT_STATE_FILE = 'project.json';
      const PROJECT_AUDIO_DIR = 'audio';
      const PROJECT_AUDIO_FILE = 'source.bin';
      const PROJECT_IMAGE_DIR = 'images';
      let opfsRoot = null;
      let activeAudioFile = null;
      let pendingRegionRestore = null;
      let isRestoringProject = false;
      let persistTimer = null;

      // ===== Sidebar Navigation =====
      const sidebarBtns = document.querySelectorAll('.sidebar-btn');

      const switchSidebarPanel = (panelName) => {
        // Update active state on sidebar buttons
        sidebarBtns.forEach(btn => {
          btn.classList.toggle('active', btn.dataset.panel === panelName);
        });

        // Show/hide panel sections based on data-section attribute
        const allSections = document.querySelectorAll('[data-section]');
        allSections.forEach(section => {
          const sectionType = section.dataset.section;
          section.style.display = (sectionType === panelName) ? '' : 'none';
        });
      };

      // Initialize sidebar click handlers
      sidebarBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const panel = btn.dataset.panel;
          if (panel) switchSidebarPanel(panel);
        });
      });

      // Initialize with audio panel on load
      setTimeout(() => switchSidebarPanel('audio'), 0);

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

      const getTrimRange = () => {
        const start = region ? region.start : Number(startInput.value || 0);
        const end = region ? region.end : Number(endInput.value || 0);
        const duration = Math.max(0, end - start);
        return { start, end, duration };
      };

      const setImageStatus = (message) => {
        if (imageStatus) {
          imageStatus.textContent = message;
        }
      };

      const setVideoOutputState = (state) => {
        if (!videoOutputLed) return;
        videoOutputLed.classList.remove('ready', 'processing');
        if (state === 'ready') {
          videoOutputLed.classList.add('ready');
        } else if (state === 'processing') {
          videoOutputLed.classList.add('processing');
        }
      };

      const setVideoRenderingState = (rendering) => {
        if (!videoRenderBtn || !videoRenderText || !videoRenderProgress) return;
        videoRenderBtn.disabled = rendering;
        videoRenderBtn.classList.toggle('is-rendering', rendering);
        videoRenderText.textContent = rendering ? 'Rendering...' : 'Render Video';
        if (rendering) {
          videoRenderProgress.style.width = '0%';
        } else {
          videoRenderProgress.style.width = '100%';
          setTimeout(() => {
            videoRenderProgress.style.width = '0%';
          }, 300);
        }
      };

      const updateTrimSummary = () => {
        if (!trimSummary) {
          return;
        }
        if (!region) {
          trimSummary.textContent = 'Trim: --';
          trimSummary.classList.add('hidden');
          return;
        }
        trimSummary.classList.remove('hidden');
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
          if (timelinePlayhead) {
            timelinePlayhead.style.left = '50px';
          }
          return;
        }
        currentTimeLabel.textContent = formatTime(wavesurfer.getCurrentTime());
        totalTimeLabel.textContent = formatTime(fileDuration);
        if (timelinePlayhead && timelineTracks) {
          const { start, duration } = getTrimRange();
          const relative = clamp(wavesurfer.getCurrentTime() - start, 0, duration || 0);
          const ratio = duration ? relative / duration : 0;
          const trackWidth = timelineTracks.clientWidth - 54; // 50px label + 4px margin
          const leftPos = 50 + (ratio * trackWidth);
          timelinePlayhead.style.left = leftPos + 'px';
        }
      };

      const clamp = (value, min, max) => {
        return Math.max(min, Math.min(max, value));
      };

      const getTimelineFitValue = () => {
        return timelineFit ? timelineFit.value : 'extend_last';
      };

      const buildRenderSegmentsLocal = (segmentsInput, duration, fit) => {
        const normalized = segmentsInput
          .map((segment) => {
            const start = Math.max(0, segment.start);
            const end = Math.min(duration, segment.end);
            const segmentFit = segment.fit === 'contain' ? 'contain' : 'cover';
            const scale = clamp(Number(segment.scale || 1), 1, 3);
            const offsetX = clamp(Number(segment.offsetX || 0), -1, 1);
            const offsetY = clamp(Number(segment.offsetY || 0), -1, 1);
            return { ...segment, start, end, fit: segmentFit, scale, offsetX, offsetY };
          })
          .filter((segment) => segment.end > segment.start)
          .sort((a, b) => a.start - b.start);

        if (!normalized.length) {
          return { segments: [], error: 'No segments provided' };
        }

        const rendered = [];
        let cursor = 0;

        for (const segment of normalized) {
          let start = segment.start;
          let end = segment.end;

          if (start > cursor) {
            if (fit === 'error') {
              return { segments: [], error: 'Timeline has gaps' };
            }
            if (fit === 'fill_black') {
              rendered.push({ start: cursor, end: start, type: 'color' });
            }
            if (fit === 'extend_last') {
              if (rendered.length === 0) {
                start = cursor;
              } else {
                rendered[rendered.length - 1].end = start;
              }
            }
          }

          if (start < cursor) {
            start = cursor;
            if (end <= start) {
              continue;
            }
          }

          rendered.push({
            start,
            end,
            type: 'image',
            imageId: segment.imageId,
            fit: segment.fit,
            scale: segment.scale,
            offsetX: segment.offsetX,
            offsetY: segment.offsetY
          });
          cursor = end;
        }

        if (cursor < duration) {
          if (fit === 'error') {
            return { segments: [], error: 'Timeline has gaps' };
          }
          if (fit === 'fill_black') {
            rendered.push({ start: cursor, end: duration, type: 'color' });
          }
          if (fit === 'extend_last' && rendered.length > 0) {
            rendered[rendered.length - 1].end = duration;
          }
        }

        return { segments: rendered.filter((segment) => segment.end > segment.start) };
      };

      const resolvePreviewResolution = () => {
        const fallback = { width: 1080, height: 1920 };
        const value = videoResolution ? videoResolution.value : '';
        if (value && value !== 'custom') {
          const parts = value.split('x').map((part) => Number(part));
          if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            return { width: parts[0], height: parts[1] };
          }
        }
        const customWidth = resolutionWidthInput ? Number(resolutionWidthInput.value || 0) : 0;
        const customHeight = resolutionHeightInput ? Number(resolutionHeightInput.value || 0) : 0;
        if (customWidth > 0 && customHeight > 0) {
          return { width: customWidth, height: customHeight };
        }
        return fallback;
      };

      const updatePreviewAspectRatio = () => {
        if (!previewViewport) {
          return;
        }
        const { width, height } = resolvePreviewResolution();
        const aspect = height ? (width + ' / ' + height) : '16 / 9';
        previewViewport.style.setProperty('--preview-aspect', aspect);
      };

      const syncResolutionInputs = () => {
        if (!videoResolution) return;
        const value = videoResolution.value;
        const isCustom = value === 'custom';
        if (resolutionWidthInput) resolutionWidthInput.disabled = !isCustom;
        if (resolutionHeightInput) resolutionHeightInput.disabled = !isCustom;
        if (!isCustom && value.includes('x')) {
          const parts = value.split('x').map((part) => Number(part));
          if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            if (resolutionWidthInput) resolutionWidthInput.value = String(parts[0]);
            if (resolutionHeightInput) resolutionHeightInput.value = String(parts[1]);
          }
        }
      };

      const resizePreviewCanvas = () => {
        if (!previewCanvas || !previewViewport) {
          return { width: 0, height: 0, dpr: 1 };
        }
        const rect = previewViewport.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        previewCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
        previewCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
        previewCanvas.style.width = width + 'px';
        previewCanvas.style.height = height + 'px';
        const ctx = previewCanvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        return { width, height, dpr };
      };

      const setPreviewPlaceholder = (message) => {
        if (previewPlaceholderText && message) {
          previewPlaceholderText.textContent = message;
        }
        if (previewPlaceholder) {
          previewPlaceholder.classList.remove('hidden');
        }
        if (previewCanvas) {
          previewCanvas.hidden = true;
        }
      };

      const showPreviewCanvas = () => {
        if (previewCanvas) {
          previewCanvas.hidden = false;
        }
        if (previewPlaceholder) {
          previewPlaceholder.classList.add('hidden');
        }
      };

      const computeDrawMetrics = (segment, image, width, height) => {
        const fit = segment.fit === 'contain' ? 'contain' : 'cover';
        const baseScale = fit === 'contain'
          ? Math.min(width / image.width, height / image.height)
          : Math.max(width / image.width, height / image.height);
        const scale = baseScale * clamp(Number(segment.scale || 1), 1, 3);
        const drawWidth = image.width * scale;
        const drawHeight = image.height * scale;
        const maxOffsetX = Math.abs(drawWidth - width) / 2;
        const maxOffsetY = Math.abs(drawHeight - height) / 2;
        const panSignX = drawWidth >= width ? -1 : 1;
        const panSignY = drawHeight >= height ? -1 : 1;
        const offsetX = clamp(Number(segment.offsetX || 0), -1, 1);
        const offsetY = clamp(Number(segment.offsetY || 0), -1, 1);
        const dx = (width - drawWidth) / 2 + panSignX * offsetX * maxOffsetX;
        const dy = (height - drawHeight) / 2 + panSignY * offsetY * maxOffsetY;
        return { drawWidth, drawHeight, dx, dy, maxOffsetX, maxOffsetY, panSignX, panSignY };
      };

      const drawPreviewFrame = (ctx, segment, image, width, height) => {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, width, height);
        if (!segment || segment.type !== 'image' || !image) {
          return;
        }
        const metrics = computeDrawMetrics(segment, image, width, height);
        ctx.drawImage(image, metrics.dx, metrics.dy, metrics.drawWidth, metrics.drawHeight);
      };

      // Real-time video preview based on current playback position
      const updateVideoPreview = () => {
        if (!previewCanvas || !previewPlaceholder) return;
        if (videoPreview) {
          videoPreview.hidden = true;
        }
        const ctx = previewCanvas.getContext('2d');
        if (!ctx) return;

        const { width, height } = resizePreviewCanvas();
        if (!width || !height) {
          setPreviewPlaceholder('Preview unavailable');
          return;
        }

        const { start, duration } = getTrimRange();
        if (!duration || !segments.length) {
          setPreviewPlaceholder('Add images and play audio');
          return;
        }

        const renderResult = buildRenderSegmentsLocal(segments, duration, getTimelineFitValue());
        if (renderResult.error) {
          setPreviewPlaceholder(renderResult.error);
          return;
        }

        const currentTime = wavesurfer ? wavesurfer.getCurrentTime() : 0;
        const relativeTime = currentTime - start;
        const currentSegment = renderResult.segments.find(seg =>
          relativeTime >= seg.start && relativeTime < seg.end
        );

        if (!currentSegment) {
          setPreviewPlaceholder('No segment at this time');
          return;
        }

        if (currentSegment.type === 'color') {
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, width, height);
          showPreviewCanvas();
          return;
        }

        const imageEntry = imageLibrary.find((img) => img.id === currentSegment.imageId);
        if (!imageEntry || !imageEntry.src) {
          setPreviewPlaceholder('Missing image');
          return;
        }
        const img = imageEntry.element || new Image();
        if (!imageEntry.element) {
          img.src = imageEntry.src;
          imageEntry.element = img;
        }
        if (img.complete && img.naturalWidth) {
          drawPreviewFrame(ctx, currentSegment, img, width, height);
          showPreviewCanvas();
          return;
        }
        img.onload = () => {
          drawPreviewFrame(ctx, currentSegment, img, width, height);
          showPreviewCanvas();
        };
      };

      const fileToBase64 = async (file) => {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, i + chunkSize);
          binary += String.fromCharCode(...chunk);
        }
        return btoa(binary);
      };

      const base64ToFile = (base64, mimeType, name) => {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mimeType });
        return new File([blob], name, { type: mimeType });
      };

      const opfsAvailable = () => {
        return Boolean(navigator.storage && navigator.storage.getDirectory);
      };

      const getOpfsRoot = async () => {
        if (!opfsAvailable()) {
          return null;
        }
        if (!opfsRoot) {
          opfsRoot = await navigator.storage.getDirectory();
        }
        return opfsRoot;
      };

      const getOpfsDirectory = async (dirName) => {
        const root = await getOpfsRoot();
        if (!root) {
          return null;
        }
        return root.getDirectoryHandle(dirName, { create: true });
      };

      const writeOpfsBlob = async (dirName, fileName, blob) => {
        const directory = await getOpfsDirectory(dirName);
        if (!directory) {
          return;
        }
        const handle = await directory.getFileHandle(fileName, { create: true });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
      };

      const readOpfsBlob = async (dirName, fileName) => {
        const directory = await getOpfsDirectory(dirName);
        if (!directory) {
          return null;
        }
        const handle = await directory.getFileHandle(fileName, { create: true });
        const file = await handle.getFile();
        if (!file.size) {
          return null;
        }
        return file;
      };

      const writeOpfsText = async (dirName, fileName, text) => {
        const directory = await getOpfsDirectory(dirName);
        if (!directory) {
          return;
        }
        const handle = await directory.getFileHandle(fileName, { create: true });
        const writable = await handle.createWritable();
        await writable.write(text);
        await writable.close();
      };

      const readOpfsText = async (dirName, fileName) => {
        const blob = await readOpfsBlob(dirName, fileName);
        if (!blob) {
          return '';
        }
        return blob.text();
      };

      const buildProjectSnapshot = () => {
        return {
          version: PROJECT_STATE_VERSION,
          audio: activeAudioFile
            ? {
                name: activeAudioFile.name,
                mimeType: activeAudioFile.type || 'audio/*',
                fileName: PROJECT_AUDIO_FILE
              }
            : null,
          images: imageLibrary
            .filter((image) => image.file)
            .map((image) => ({
              id: image.id,
              name: image.name,
              mimeType: image.mimeType || (image.file ? image.file.type : 'image/png'),
              fileName: image.id + '.bin'
            })),
          segments: segments.map((segment) => ({
            id: segment.id,
            start: segment.start,
            end: segment.end,
            imageId: segment.imageId,
            fit: segment.fit === 'contain' ? 'contain' : 'cover',
            scale: Number(segment.scale || 1),
            offsetX: Number(segment.offsetX || 0),
            offsetY: Number(segment.offsetY || 0)
          })),
          selectedImageId,
          selectedSegmentId,
          controls: {
            start: Number(startInput.value || 0),
            end: Number(endInput.value || 0),
            fadeIn: Number(fadeInInput.value || 0),
            fadeOut: Number(fadeOutInput.value || 0),
            resolution: videoResolution ? videoResolution.value : '1080x1920',
            resolutionWidth: resolutionWidthInput ? Number(resolutionWidthInput.value || 1080) : 1080,
            resolutionHeight: resolutionHeightInput ? Number(resolutionHeightInput.value || 1920) : 1920,
            fps: videoFps ? String(videoFps.value || '30') : '30',
            timelineFit: timelineFit ? timelineFit.value : 'extend_last'
          }
        };
      };

      const saveProjectSnapshot = async () => {
        if (!opfsAvailable() || isRestoringProject) {
          return;
        }
        if (activeAudioFile) {
          await writeOpfsBlob(PROJECT_AUDIO_DIR, PROJECT_AUDIO_FILE, activeAudioFile);
        }
        const imageWrites = imageLibrary
          .filter((image) => image.file)
          .map((image) => writeOpfsBlob(PROJECT_IMAGE_DIR, image.id + '.bin', image.file));
        await Promise.all(imageWrites);
        const snapshot = buildProjectSnapshot();
        await writeOpfsText(PROJECT_STATE_DIR, PROJECT_STATE_FILE, JSON.stringify(snapshot));
      };

      const queueProjectSave = () => {
        if (!opfsAvailable() || isRestoringProject) {
          return;
        }
        if (persistTimer) {
          clearTimeout(persistTimer);
        }
        persistTimer = setTimeout(() => {
          saveProjectSnapshot();
        }, 120);
      };

      const restoreProjectSnapshot = async () => {
        if (!opfsAvailable()) {
          return;
        }
        isRestoringProject = true;
        try {
          const text = await readOpfsText(PROJECT_STATE_DIR, PROJECT_STATE_FILE);
          if (!text) {
            return;
          }

          const snapshot = JSON.parse(text);
          if (!snapshot || snapshot.version !== PROJECT_STATE_VERSION) {
            return;
          }

          if (snapshot.controls) {
            const controls = snapshot.controls;
            if (fadeInInput) fadeInInput.value = String(Number(controls.fadeIn || 0));
            if (fadeOutInput) fadeOutInput.value = String(Number(controls.fadeOut || 0));
            if (fadeInRange) fadeInRange.value = fadeInInput.value;
            if (fadeOutRange) fadeOutRange.value = fadeOutInput.value;
            if (videoResolution && controls.resolution) videoResolution.value = String(controls.resolution);
            if (resolutionWidthInput) resolutionWidthInput.value = String(Number(controls.resolutionWidth || 1080));
            if (resolutionHeightInput) resolutionHeightInput.value = String(Number(controls.resolutionHeight || 1920));
            if (videoFps && controls.fps) videoFps.value = String(controls.fps);
            if (timelineFit && controls.timelineFit) timelineFit.value = String(controls.timelineFit);
            if (startInput) startInput.value = String(Number(controls.start || 0).toFixed(2));
            if (endInput) endInput.value = String(Number(controls.end || 0).toFixed(2));
            if (durationInput) {
              const start = Number(controls.start || 0);
              const end = Number(controls.end || 0);
              durationInput.value = String(Math.max(0, end - start).toFixed(2));
            }
            syncResolutionInputs();
            updatePreviewAspectRatio();
          }

          imageLibrary = [];
          const images = Array.isArray(snapshot.images) ? snapshot.images : [];
          for (const imageMeta of images) {
            if (!imageMeta.fileName) {
              continue;
            }
            const blob = await readOpfsBlob(PROJECT_IMAGE_DIR, String(imageMeta.fileName));
            if (!blob) {
              continue;
            }
            const mimeType = String(imageMeta.mimeType || blob.type || 'image/png');
            const name = String(imageMeta.name || (imageMeta.id + '.png'));
            const file = new File([blob], name, { type: mimeType });
            const src = URL.createObjectURL(file);
            addImageToLibrary(
              {
                id: String(imageMeta.id || ('img_' + Date.now())),
                name,
                mimeType,
                src,
                file
              },
              { persist: false, select: false }
            );
          }
          selectedImageId = snapshot.selectedImageId || (imageLibrary[0] ? imageLibrary[0].id : null);
          renderImageLibrary();

          const knownImageIds = new Set(imageLibrary.map((image) => image.id));
          segments = (Array.isArray(snapshot.segments) ? snapshot.segments : [])
            .filter((segment) => knownImageIds.has(String(segment.imageId || '')))
            .map((segment) => ({
              id: String(segment.id || ('seg_' + Date.now())),
              start: Number(segment.start || 0),
              end: Number(segment.end || 0),
              imageId: String(segment.imageId || ''),
              fit: segment.fit === 'contain' ? 'contain' : 'cover',
              scale: Number(segment.scale || 1),
              offsetX: Number(segment.offsetX || 0),
              offsetY: Number(segment.offsetY || 0)
            }));
          selectedSegmentId = snapshot.selectedSegmentId || null;
          renderTimeline();

          const audioMeta = snapshot.audio;
          if (audioMeta && audioMeta.fileName) {
            const blob = await readOpfsBlob(PROJECT_AUDIO_DIR, String(audioMeta.fileName));
            if (blob) {
              const mimeType = String(audioMeta.mimeType || blob.type || 'audio/*');
              const name = String(audioMeta.name || 'audio');
              const file = new File([blob], name, { type: mimeType });
              activeAudioFile = file;
              pendingRegionRestore = snapshot.controls
                ? {
                    start: Number(snapshot.controls.start || 0),
                    end: Number(snapshot.controls.end || 0)
                  }
                : null;
              initWaveform(file);
            }
          }
        } finally {
          isRestoringProject = false;
        }
      };

      const decodeAudioFile = async (file) => {
        const buffer = await file.arrayBuffer();
        const context = new (window.AudioContext || window.webkitAudioContext)();
        const audioBuffer = await context.decodeAudioData(buffer.slice(0));
        await context.close();
        return audioBuffer;
      };

      const renderTrimmedAudio = async (audioBuffer, start, duration, fadeIn, fadeOut) => {
        const sampleRate = audioBuffer.sampleRate;
        const channels = audioBuffer.numberOfChannels;
        const frameCount = Math.max(1, Math.ceil(duration * sampleRate));
        const offline = new OfflineAudioContext(channels, frameCount, sampleRate);
        const source = offline.createBufferSource();
        const gain = offline.createGain();
        source.buffer = audioBuffer;
        source.connect(gain).connect(offline.destination);

        const safeFadeIn = Math.max(0, Math.min(fadeIn, duration));
        const safeFadeOut = Math.max(0, Math.min(fadeOut, duration));

        if (safeFadeIn > 0) {
          gain.gain.setValueAtTime(0, 0);
          gain.gain.linearRampToValueAtTime(1, safeFadeIn);
        } else {
          gain.gain.setValueAtTime(1, 0);
        }

        if (safeFadeOut > 0) {
          const fadeOutStart = Math.max(0, duration - safeFadeOut);
          gain.gain.setValueAtTime(1, fadeOutStart);
          gain.gain.linearRampToValueAtTime(0, duration);
        }

        source.start(0, start, duration);
        const rendered = await offline.startRendering();
        source.stop();
        return rendered;
      };

      const audioBufferToPlanar = (audioBuffer) => {
        const channels = audioBuffer.numberOfChannels;
        const frames = audioBuffer.length;
        const data = new Float32Array(channels * frames);
        for (let channel = 0; channel < channels; channel += 1) {
          const channelData = audioBuffer.getChannelData(channel);
          data.set(channelData, channel * frames);
        }
        return {
          data,
          numberOfChannels: channels,
          sampleRate: audioBuffer.sampleRate,
          numberOfFrames: frames
        };
      };

      const exportWorker = (() => {
        const workerCode = \`
          import { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioSampleSource, AudioSample } from 'https://esm.sh/mediabunny@1.13.0';

          const AUDIO_CODEC = 'mp4a.40.2';
          const VIDEO_CODEC = 'avc1.640028';
          const AUDIO_BITRATE = 192000;
          const VIDEO_BITRATE = 6000000;

          const canEncodeAudio = async (sampleRate, numberOfChannels) => {
            if (typeof AudioEncoder === 'undefined') {
              return false;
            }
            const support = await AudioEncoder.isConfigSupported({
              codec: AUDIO_CODEC,
              sampleRate,
              numberOfChannels,
              bitrate: AUDIO_BITRATE
            });
            return support.supported;
          };

          const canEncodeVideo = async (width, height, fps) => {
            if (typeof VideoEncoder === 'undefined') {
              return false;
            }
            const support = await VideoEncoder.isConfigSupported({
              codec: VIDEO_CODEC,
              width,
              height,
              bitrate: VIDEO_BITRATE,
              framerate: fps
            });
            return support.supported;
          };

          const buildRenderSegments = (segmentsInput, duration, fit) => {
            const normalized = segmentsInput
              .map((segment) => {
                const start = Math.max(0, segment.start);
                const end = Math.min(duration, segment.end);
                const segmentFit = segment.fit === 'contain' ? 'contain' : 'cover';
                const scale = Math.min(3, Math.max(1, Number(segment.scale || 1)));
                const offsetX = Math.min(1, Math.max(-1, Number(segment.offsetX || 0)));
                const offsetY = Math.min(1, Math.max(-1, Number(segment.offsetY || 0)));
                return { ...segment, start, end, fit: segmentFit, scale, offsetX, offsetY };
              })
              .filter((segment) => segment.end > segment.start)
              .sort((a, b) => a.start - b.start);

            if (!normalized.length) {
              return { segments: [], error: 'No segments provided' };
            }

            const rendered = [];
            let cursor = 0;

            for (const segment of normalized) {
              let start = segment.start;
              let end = segment.end;

              if (start > cursor) {
                if (fit === 'error') {
                  return { segments: [], error: 'Timeline has gaps' };
                }
                if (fit === 'fill_black') {
                  rendered.push({ start: cursor, end: start, type: 'color' });
                }
                if (fit === 'extend_last') {
                  if (rendered.length === 0) {
                    start = cursor;
                  } else {
                    rendered[rendered.length - 1].end = start;
                  }
                }
              }

              if (start < cursor) {
                start = cursor;
                if (end <= start) {
                  continue;
                }
              }

              rendered.push({
                start,
                end,
                type: 'image',
                imageId: segment.imageId,
                fit: segment.fit,
                scale: segment.scale,
                offsetX: segment.offsetX,
                offsetY: segment.offsetY
              });
              cursor = end;
            }

            if (cursor < duration) {
              if (fit === 'error') {
                return { segments: [], error: 'Timeline has gaps' };
              }
              if (fit === 'fill_black') {
                rendered.push({ start: cursor, end: duration, type: 'color' });
              }
              if (fit === 'extend_last' && rendered.length > 0) {
                rendered[rendered.length - 1].end = duration;
              }
            }

            return { segments: rendered.filter((segment) => segment.end > segment.start) };
          };

          const loadSegmentImages = async (renderSegments, images) => {
            const map = new Map();
            for (const segment of renderSegments) {
              if (segment.type !== 'image') {
                continue;
              }
              const imageId = segment.imageId || '';
              if (map.has(imageId)) {
                continue;
              }
              const image = images.find((entry) => entry.id === imageId);
              if (!image) {
                throw new Error('Missing image data');
              }
              const blob = new Blob([image.buffer], { type: image.mimeType });
              const bitmap = await createImageBitmap(blob);
              map.set(imageId, bitmap);
            }
            return map;
          };

          const drawSegmentFrame = (ctx, segment, imageBitmaps, width, height) => {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, width, height);
            if (!segment || segment.type !== 'image') {
              return;
            }
            const bitmap = imageBitmaps.get(segment.imageId || '');
            if (!bitmap) {
              return;
            }
            const fit = segment.fit === 'contain' ? 'contain' : 'cover';
            const baseScale = fit === 'contain'
              ? Math.min(width / bitmap.width, height / bitmap.height)
              : Math.max(width / bitmap.width, height / bitmap.height);
            const extraScale = Math.min(3, Math.max(1, Number(segment.scale || 1)));
            const scale = baseScale * extraScale;
            const drawWidth = bitmap.width * scale;
            const drawHeight = bitmap.height * scale;
            const maxOffsetX = Math.abs(drawWidth - width) / 2;
            const maxOffsetY = Math.abs(drawHeight - height) / 2;
            const panSignX = drawWidth >= width ? -1 : 1;
            const panSignY = drawHeight >= height ? -1 : 1;
            const offsetX = Math.min(1, Math.max(-1, Number(segment.offsetX || 0)));
            const offsetY = Math.min(1, Math.max(-1, Number(segment.offsetY || 0)));
            const dx = (width - drawWidth) / 2 + panSignX * offsetX * maxOffsetX;
            const dy = (height - drawHeight) / 2 + panSignY * offsetY * maxOffsetY;
            ctx.drawImage(bitmap, dx, dy, drawWidth, drawHeight);
          };

          const extractBuffer = (bufferLike) => {
            if (bufferLike instanceof Uint8Array) {
              return {
                buffer: bufferLike.buffer,
                offset: bufferLike.byteOffset,
                length: bufferLike.byteLength
              };
            }
            return {
              buffer: bufferLike,
              offset: 0,
              length: bufferLike.byteLength || 0
            };
          };

          const renderAudioM4a = async (payload) => {
            const audio = payload.audio;
            const supported = await canEncodeAudio(audio.sampleRate, audio.numberOfChannels);
            if (!supported) {
              throw new Error('AAC export is not supported in this browser.');
            }
            const data = audio.data instanceof Float32Array
              ? audio.data
              : new Float32Array(audio.data);
            const output = new Output({
              format: new Mp4OutputFormat(),
              target: new BufferTarget()
            });
            const audioSource = new AudioSampleSource({
              codec: 'aac',
              bitrate: AUDIO_BITRATE
            });
            output.addAudioTrack(audioSource);
            await output.start();
            const sample = new AudioSample({
              data,
              format: 'f32-planar',
              numberOfChannels: audio.numberOfChannels,
              sampleRate: audio.sampleRate,
              timestamp: 0
            });
            await audioSource.add(sample);
            sample.close();
            await output.finalize();
            return extractBuffer(output.target.buffer);
          };

          const renderVideoMp4 = async (payload, jobId) => {
            const [width, height] = payload.resolution.split('x').map(Number);
            const audio = payload.audio;
            const audioSupported = await canEncodeAudio(audio.sampleRate, audio.numberOfChannels);
            const videoSupported = await canEncodeVideo(width, height, payload.fps);
            if (!audioSupported || !videoSupported) {
              throw new Error('H.264/AAC export is not supported in this browser.');
            }
            const data = audio.data instanceof Float32Array
              ? audio.data
              : new Float32Array(audio.data);

            const renderResult = buildRenderSegments(payload.segments, payload.duration, payload.timelineFit);
            if (renderResult.error) {
              throw new Error(renderResult.error);
            }

            const imageBitmaps = await loadSegmentImages(renderResult.segments, payload.images);
            const canvas = new OffscreenCanvas(width, height);
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              throw new Error('Canvas context not available');
            }

            const output = new Output({
              format: new Mp4OutputFormat(),
              target: new BufferTarget()
            });
            const videoSource = new CanvasSource(canvas, {
              codec: 'avc',
              bitrate: VIDEO_BITRATE
            });
            const audioSource = new AudioSampleSource({
              codec: 'aac',
              bitrate: AUDIO_BITRATE
            });
            output.addVideoTrack(videoSource, { frameRate: payload.fps });
            output.addAudioTrack(audioSource);
            await output.start();
            const sample = new AudioSample({
              data,
              format: 'f32-planar',
              numberOfChannels: audio.numberOfChannels,
              sampleRate: audio.sampleRate,
              timestamp: 0
            });
            await audioSource.add(sample);
            sample.close();

            const totalFrames = Math.ceil(payload.duration * payload.fps);
            let segmentIndex = 0;
            let lastProgress = -1;
            for (let i = 0; i < totalFrames; i += 1) {
              const timestamp = i / payload.fps;
              while (
                segmentIndex < renderResult.segments.length &&
                timestamp >= renderResult.segments[segmentIndex].end
              ) {
                segmentIndex += 1;
              }
              const segment = renderResult.segments[Math.min(segmentIndex, renderResult.segments.length - 1)];
              drawSegmentFrame(ctx, segment, imageBitmaps, width, height);
              await videoSource.add(timestamp, 1 / payload.fps);
              const progress = Math.floor(((i + 1) / totalFrames) * 100);
              if (progress !== lastProgress) {
                lastProgress = progress;
                self.postMessage({ id: jobId, type: 'progress', value: progress });
              }
            }

            await output.finalize();
            imageBitmaps.forEach((bitmap) => bitmap.close());
            return extractBuffer(output.target.buffer);
          };

          self.onmessage = async (event) => {
            const message = event.data || {};
            const jobId = message.id;
            try {
              if (message.action === 'audio') {
                self.postMessage({ id: jobId, type: 'progress', value: 5 });
                const result = await renderAudioM4a(message.payload);
                self.postMessage({ id: jobId, type: 'progress', value: 100 });
                self.postMessage({ id: jobId, type: 'result', payload: result }, [result.buffer]);
                return;
              }
              if (message.action === 'video') {
                const result = await renderVideoMp4(message.payload, jobId);
                self.postMessage({ id: jobId, type: 'result', payload: result }, [result.buffer]);
              }
            } catch (err) {
              const text = err && err.message ? err.message : 'Export failed';
              self.postMessage({ id: jobId, type: 'error', message: text });
            }
          };
        \`;
        const blob = new Blob([workerCode], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const worker = new Worker(url, { type: 'module' });
        URL.revokeObjectURL(url);
        return worker;
      })();

      const exportJobs = new Map();
      let exportJobId = 0;

      exportWorker.onmessage = (event) => {
        const message = event.data || {};
        const entry = exportJobs.get(message.id);
        if (!entry) {
          return;
        }
        if (message.type === 'progress' && entry.onProgress) {
          entry.onProgress(message.value);
          return;
        }
        if (message.type === 'result') {
          exportJobs.delete(message.id);
          entry.resolve(message.payload);
          return;
        }
        if (message.type === 'error') {
          exportJobs.delete(message.id);
          entry.reject(new Error(message.message || 'Export failed'));
        }
      };

      const callExportWorker = (action, payload, transfer, onProgress) => {
        const id = exportJobId + 1;
        exportJobId = id;
        return new Promise((resolve, reject) => {
          exportJobs.set(id, { resolve, reject, onProgress });
          exportWorker.postMessage({ id, action, payload }, transfer);
        });
      };

      const buildExportBlob = (payload, mimeType) => {
        const buffer = payload.buffer;
        const offset = payload.offset || 0;
        const length = payload.length || (buffer ? buffer.byteLength : 0);
        const view = new Uint8Array(buffer, offset, length);
        return new Blob([view], { type: mimeType });
      };

      const renderAudioM4a = async ({ file, start, duration, fadeIn, fadeOut }, onProgress) => {
        const decoded = await decodeAudioFile(file);
        const trimmed = await renderTrimmedAudio(decoded, start, duration, fadeIn, fadeOut);
        const audio = audioBufferToPlanar(trimmed);
        const payload = { audio };
        const result = await callExportWorker('audio', payload, [audio.data.buffer], onProgress);
        return buildExportBlob(result, AUDIO_MIME);
      };

      const renderVideoMp4 = async (
        { audioFile, start, duration, fadeIn, fadeOut, segments: segmentsInput, timelineFit, resolution, fps },
        onProgress
      ) => {
        const decoded = await decodeAudioFile(audioFile);
        const trimmed = await renderTrimmedAudio(decoded, start, duration, fadeIn, fadeOut);
        const audio = audioBufferToPlanar(trimmed);
        const imageIds = new Set(segmentsInput.map((segment) => segment.imageId).filter(Boolean));
        const images = [];
        const transfers = [audio.data.buffer];
        for (const id of imageIds) {
          const image = imageLibrary.find((item) => item.id === id);
          if (!image || !image.file) {
            throw new Error('Missing image data');
          }
          const buffer = await image.file.arrayBuffer();
          images.push({
            id,
            mimeType: image.mimeType || image.file.type || 'image/png',
            buffer
          });
          transfers.push(buffer);
        }
        const payload = {
          audio,
          duration,
          segments: segmentsInput,
          timelineFit,
          resolution,
          fps,
          images
        };
        const result = await callExportWorker('video', payload, transfers, onProgress);
        return buildExportBlob(result, VIDEO_MIME);
      };

      const addImageToLibrary = (entry, options = {}) => {
        const imageElement = new Image();
        imageElement.src = entry.src;
        imageLibrary = [...imageLibrary, { ...entry, element: imageElement }];
        if (options.select !== false) {
          selectedImageId = entry.id;
        }
        renderImageLibrary();
        updateVideoPreview();
        if (options.persist !== false) {
          queueProjectSave();
        }
      };

      const readFiles = (fileList) => {
        return Array.from(fileList || []);
      };

      const findAudioFile = (fileList) => {
        return readFiles(fileList).find((file) => String(file.type || '').startsWith('audio/')) || null;
      };

      const findImageFiles = (fileList) => {
        return readFiles(fileList).filter((file) => String(file.type || '').startsWith('image/'));
      };

      const loadAudioFile = (file) => {
        if (!file) return;
        activeAudioFile = file;
        pendingRegionRestore = null;
        initWaveform(file);
        queueProjectSave();
      };

      const addImageFilesToLibrary = (files) => {
        files.forEach((file, index) => {
          const id = 'img_' + Date.now() + '_' + index;
          const src = URL.createObjectURL(file);
          addImageToLibrary({
            id,
            name: file.name,
            mimeType: file.type || 'image/png',
            src,
            file
          });
        });
      };

      const addTimelineSegmentAt = (imageId, preferredStart) => {
        const { duration } = getTrimRange();
        if (!duration) {
          setImageStatus('Load audio and set a trim range first.');
          return null;
        }
        normalizeSegments();
        const sorted = [...segments].sort((a, b) => a.start - b.start);
        let index = sorted.findIndex((segment) => segment.start > preferredStart);
        if (index < 0) {
          index = sorted.length;
        }
        const prev = index > 0 ? sorted[index - 1] : null;
        const next = index < sorted.length ? sorted[index] : null;
        const minStart = prev ? prev.end : 0;
        const maxEnd = next ? next.start : duration;
        if (maxEnd - minStart < MIN_SEGMENT_DURATION) {
          setImageStatus('No space at this drop position.');
          return null;
        }
        const maxStart = Math.max(minStart, maxEnd - MIN_SEGMENT_DURATION);
        const start = clamp(preferredStart, minStart, maxStart);
        const length = Math.min(DEFAULT_SEGMENT_DURATION, Math.max(MIN_SEGMENT_DURATION, maxEnd - start));
        const created = {
          id: 'seg_' + Date.now(),
          start,
          end: start + length,
          imageId,
          fit: 'cover',
          scale: 1,
          offsetX: 0,
          offsetY: 0
        };
        segments.push(created);
        setSelectedSegment(created.id);
        return created;
      };

      const renderImageLibrary = () => {
        if (!imageLibraryGrid || !imageUploadBtn) return;
        imageLibraryGrid.innerHTML = '';
        imageLibraryGrid.appendChild(imageUploadBtn);
        imageLibrary.forEach((image) => {
          const card = document.createElement('div');
          card.className = 'image-card';
          card.draggable = true;
          if (image.id === selectedImageId) {
            card.classList.add('selected');
          }
          const img = document.createElement('img');
          img.src = image.src;
          img.alt = image.name || 'image';
          const label = document.createElement('div');
          label.className = 'image-label';
          label.textContent = image.name || 'Image';
          card.appendChild(img);
          card.appendChild(label);
          card.addEventListener('click', () => {
            selectedImageId = image.id;
            renderImageLibrary();
            queueProjectSave();
          });
          card.addEventListener('dragstart', (event) => {
            if (!event.dataTransfer) return;
            event.dataTransfer.effectAllowed = 'copy';
            event.dataTransfer.setData(IMAGE_DRAG_MIME, image.id);
            event.dataTransfer.setData('text/plain', image.id);
            card.classList.add('is-dragging');
          });
          card.addEventListener('dragend', () => {
            card.classList.remove('is-dragging');
          });
          imageLibraryGrid.appendChild(card);
        });
      };

      const normalizeSegments = () => {
        const { duration } = getTrimRange();
        if (!duration) {
          segments = [];
          return;
        }
        segments = segments
          .map((segment) => {
            const start = clamp(segment.start, 0, duration);
            const end = clamp(segment.end, start + MIN_SEGMENT_DURATION, duration);
            const fit = segment.fit === 'contain' ? 'contain' : 'cover';
            const scale = clamp(Number(segment.scale || 1), 1, 3);
            const offsetX = clamp(Number(segment.offsetX || 0), -1, 1);
            const offsetY = clamp(Number(segment.offsetY || 0), -1, 1);
            return { ...segment, start, end, fit, scale, offsetX, offsetY };
          })
          .filter((segment) => segment.end - segment.start >= MIN_SEGMENT_DURATION)
          .sort((a, b) => a.start - b.start);
      };

      const renderTimelineRuler = (duration, width) => {
        const ruler = document.getElementById('timeline-ruler');
        if (!ruler) return;
        ruler.innerHTML = '';
        if (!duration || !width) return;

        const pxPerSec = width / duration;
        // Determine tick interval based on zoom level
        let tickInterval = 1;
        if (duration > 60) tickInterval = 10;
        else if (duration > 30) tickInterval = 5;
        else if (duration > 10) tickInterval = 2;

        for (let t = 0; t <= duration; t += tickInterval) {
          const tick = document.createElement('span');
          tick.style.position = 'absolute';
          tick.style.left = (t * pxPerSec) + 'px';
          tick.style.transform = 'translateX(-50%)';
          tick.textContent = t + 's';
          ruler.appendChild(tick);
        }
      };

      const renderTimelineWaveform = (duration, width, height) => {
        if (!timelineWaveformCanvas || !wavesurfer) return;
        const ctx = timelineWaveformCanvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        timelineWaveformCanvas.width = width;
        timelineWaveformCanvas.height = height;

        // Get audio peaks from wavesurfer
        const peaks = wavesurfer.backend?.getPeaks?.(Math.floor(width)) || [];
        if (!peaks.length) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw waveform
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, 'rgba(6, 182, 212, 0.6)');
        gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.6)');
        gradient.addColorStop(1, 'rgba(236, 72, 153, 0.6)');
        ctx.fillStyle = gradient;

        const centerY = height / 2;
        const barWidth = Math.max(1, width / peaks.length);

        for (let i = 0; i < peaks.length; i++) {
          const peak = Math.abs(peaks[i] || 0);
          const barHeight = peak * height * 0.9;
          const x = i * barWidth;
          ctx.fillRect(x, centerY - barHeight / 2, barWidth - 0.5, barHeight);
        }
      };

      const renderTimeline = () => {
        if (!timelineSegments || !timelineTracks) return;
        timelineSegments.innerHTML = '';
        const { duration } = getTrimRange();
        if (timelineDuration) {
          timelineDuration.textContent = duration ? duration.toFixed(2) + 's' : '0.00s';
        }
        if (!duration) {
          selectedSegmentId = null;
          syncSegmentInspector();
          updateVideoPreview();
          return;
        }
        const usableWidth = timelineSegments.clientWidth || timelineTracks.clientWidth - 60;
        if (!usableWidth) {
          return;
        }

        // Render ruler
        renderTimelineRuler(duration, usableWidth);

        // Render waveform on audio track
        if (timelineWaveformCanvas) {
          renderTimelineWaveform(duration, usableWidth, 32);
        }

        normalizeSegments();
        if (selectedSegmentId && !segments.find((segment) => segment.id === selectedSegmentId)) {
          selectedSegmentId = null;
        }
        const pxPerSec = usableWidth / duration;
        segments.forEach((segment) => {
          const segmentEl = document.createElement('div');
          segmentEl.className = 'timeline-segment';
          segmentEl.dataset.segmentId = segment.id;
          if (segment.id === selectedSegmentId) {
            segmentEl.classList.add('selected');
          }
          const width = Math.max(24, (segment.end - segment.start) * pxPerSec);
          segmentEl.style.left = segment.start * pxPerSec + 'px';
          segmentEl.style.width = width + 'px';

          // Find the image for this segment
          const image = imageLibrary.find((item) => item.id === segment.imageId);

          // Image thumbnail background
          const thumb = document.createElement('div');
          thumb.className = 'segment-thumb';
          if (image && image.src) {
            thumb.style.backgroundImage = 'url(' + image.src + ')';
          }

          // Overlay with label
          const overlay = document.createElement('div');
          overlay.className = 'segment-overlay';
          const label = document.createElement('div');
          label.className = 'segment-label';
          label.textContent = image ? image.name : 'No Image';
          overlay.appendChild(label);

          // Resize handles
          const leftHandle = document.createElement('div');
          leftHandle.className = 'segment-handle left';
          leftHandle.dataset.handle = 'start';
          const rightHandle = document.createElement('div');
          rightHandle.className = 'segment-handle right';
          rightHandle.dataset.handle = 'end';

          segmentEl.appendChild(thumb);
          segmentEl.appendChild(overlay);
          segmentEl.appendChild(leftHandle);
          segmentEl.appendChild(rightHandle);
          timelineSegments.appendChild(segmentEl);
        });

        syncSegmentInspector();

        // Update video preview to show current frame
        updateVideoPreview();
      };

      const getSelectedSegment = () => {
        if (!selectedSegmentId) return null;
        return segments.find((segment) => segment.id === selectedSegmentId) || null;
      };

      const syncSegmentInspector = () => {
        const segment = getSelectedSegment();
        const hasSelection = Boolean(segment);
        const controls = [
          segmentFitInput,
          segmentZoomInput,
          segmentZoomNumber,
          segmentPosXInput,
          segmentPosYInput,
          segmentResetBtn
        ];
        controls.forEach((control) => {
          if (control) {
            control.disabled = !hasSelection;
          }
        });
        if (segmentEmptyNote) {
          segmentEmptyNote.classList.toggle('hidden', hasSelection);
        }
        if (!segment) {
          return;
        }
        if (segmentFitInput) segmentFitInput.value = segment.fit || 'cover';
        if (segmentZoomInput || segmentZoomNumber) {
          const value = Number(segment.scale || 1);
          const formatted = Number.isFinite(value) ? value : 1;
          if (segmentZoomInput) segmentZoomInput.value = String(formatted);
          if (segmentZoomNumber) segmentZoomNumber.value = String(formatted);
        }
        if (segmentPosXInput) segmentPosXInput.value = String(Math.round((segment.offsetX || 0) * 100));
        if (segmentPosYInput) segmentPosYInput.value = String(Math.round((segment.offsetY || 0) * 100));
      };

      const updateSegmentSelectionStyles = () => {
        if (!timelineSegments) return;
        const segmentEls = timelineSegments.querySelectorAll('.timeline-segment');
        segmentEls.forEach((el) => {
          const match = el.dataset.segmentId === selectedSegmentId;
          el.classList.toggle('selected', match);
        });
      };

      const setSelectedSegment = (id, shouldRender = true) => {
        selectedSegmentId = id;
        if (shouldRender) {
          renderTimeline();
        } else {
          updateSegmentSelectionStyles();
          updateVideoPreview();
        }
        syncSegmentInspector();
        queueProjectSave();
      };

      const updateSelectedSegment = (updates) => {
        const segment = getSelectedSegment();
        if (!segment) return;
        if (typeof updates.fit === 'string') {
          segment.fit = updates.fit === 'contain' ? 'contain' : 'cover';
        }
        if (typeof updates.scale === 'number') {
          segment.scale = clamp(updates.scale, 1, 3);
        }
        if (typeof updates.offsetX === 'number') {
          segment.offsetX = clamp(updates.offsetX, -1, 1);
        }
        if (typeof updates.offsetY === 'number') {
          segment.offsetY = clamp(updates.offsetY, -1, 1);
        }
        syncSegmentInspector();
        updateVideoPreview();
        queueProjectSave();
      };

      const updateVideoDuration = () => {
        normalizeSegments();
        renderTimeline();
        queueProjectSave();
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
        updateVideoDuration();
        queueProjectSave();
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
        updateVideoDuration();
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
          if (pendingRegionRestore) {
            const restoredStart = clamp(Number(pendingRegionRestore.start || 0), 0, fileDuration);
            const restoredEnd = clamp(Number(pendingRegionRestore.end || fileDuration), restoredStart, fileDuration);
            if (region) {
              region.update({ start: restoredStart, end: restoredEnd });
            }
            pendingRegionRestore = null;
          }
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
          updateVideoPreview();
          if (region && wavesurfer.isPlaying()) {
            const now = wavesurfer.getCurrentTime();
            if (now < region.start || now > region.end) {
              wavesurfer.pause();
              seekToTime(region.start);
            }
          }
        });
        wavesurfer.on('seek', () => {
          updateTimeline();
          updateVideoPreview();
        });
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
        updatePreviewAspectRatio();
        renderTimeline();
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
      fadeInInput.addEventListener('change', queueProjectSave);
      fadeOutInput.addEventListener('change', queueProjectSave);
      fadeInRange.addEventListener('change', queueProjectSave);
      fadeOutRange.addEventListener('change', queueProjectSave);

      if (videoResolution) {
        videoResolution.addEventListener('change', () => {
          syncResolutionInputs();
          updatePreviewAspectRatio();
          updateVideoPreview();
          queueProjectSave();
        });
      }

      if (resolutionWidthInput) {
        resolutionWidthInput.addEventListener('input', () => {
          updatePreviewAspectRatio();
          updateVideoPreview();
          queueProjectSave();
        });
      }

      if (resolutionHeightInput) {
        resolutionHeightInput.addEventListener('input', () => {
          updatePreviewAspectRatio();
          updateVideoPreview();
          queueProjectSave();
        });
      }

      if (timelineFit) {
        timelineFit.addEventListener('change', () => {
          updateVideoPreview();
          queueProjectSave();
        });
      }

      if (videoFps) {
        videoFps.addEventListener('change', () => {
          queueProjectSave();
        });
      }

      if (segmentFitInput) {
        segmentFitInput.addEventListener('change', () => {
          updateSelectedSegment({ fit: segmentFitInput.value });
        });
      }

      const syncZoomInputs = (value) => {
        const numeric = Number(value);
        const formatted = Number.isFinite(numeric) ? numeric.toFixed(2) : '1.00';
        if (segmentZoomInput) segmentZoomInput.value = formatted;
        if (segmentZoomNumber) segmentZoomNumber.value = formatted;
      };

      if (segmentZoomInput) {
        segmentZoomInput.addEventListener('input', () => {
          const value = clamp(Number(segmentZoomInput.value || 1), 1, 3);
          syncZoomInputs(value);
          updateSelectedSegment({ scale: value });
        });
      }

      if (segmentZoomNumber) {
        segmentZoomNumber.addEventListener('input', () => {
          const value = clamp(Number(segmentZoomNumber.value || 1), 1, 3);
          syncZoomInputs(value);
          updateSelectedSegment({ scale: value });
        });
      }

      if (segmentPosXInput) {
        segmentPosXInput.addEventListener('input', () => {
          const value = clamp(Number(segmentPosXInput.value || 0), -100, 100) / 100;
          updateSelectedSegment({ offsetX: value });
        });
      }

      if (segmentPosYInput) {
        segmentPosYInput.addEventListener('input', () => {
          const value = clamp(Number(segmentPosYInput.value || 0), -100, 100) / 100;
          updateSelectedSegment({ offsetY: value });
        });
      }

      if (segmentResetBtn) {
        segmentResetBtn.addEventListener('click', () => {
          updateSelectedSegment({ fit: 'cover', scale: 1, offsetX: 0, offsetY: 0 });
          syncZoomInputs(1);
        });
      }

      if (previewCanvas) {
        previewCanvas.addEventListener('pointerdown', (event) => {
          const segment = getSelectedSegment();
          if (!segment) return;
          const imageEntry = imageLibrary.find((img) => img.id === segment.imageId);
          if (!imageEntry || !imageEntry.element || !imageEntry.element.naturalWidth) return;
          const { width, height } = resizePreviewCanvas();
          if (!width || !height) return;
          const metrics = computeDrawMetrics(segment, imageEntry.element, width, height);
          previewDrag = {
            id: segment.id,
            startX: event.clientX,
            startY: event.clientY,
            startOffsetX: segment.offsetX || 0,
            startOffsetY: segment.offsetY || 0,
            maxOffsetX: metrics.maxOffsetX,
            maxOffsetY: metrics.maxOffsetY,
            panSignX: metrics.panSignX,
            panSignY: metrics.panSignY
          };
          previewCanvas.setPointerCapture(event.pointerId);
          event.preventDefault();
        });
      }

      window.addEventListener('pointermove', (event) => {
        if (!previewDrag) return;
        const segment = getSelectedSegment();
        if (!segment || segment.id !== previewDrag.id) return;
        let nextOffsetX = previewDrag.startOffsetX;
        let nextOffsetY = previewDrag.startOffsetY;
        if (previewDrag.maxOffsetX > 0) {
          const deltaX = event.clientX - previewDrag.startX;
          nextOffsetX = previewDrag.startOffsetX + (deltaX / (previewDrag.panSignX * previewDrag.maxOffsetX));
        }
        if (previewDrag.maxOffsetY > 0) {
          const deltaY = event.clientY - previewDrag.startY;
          nextOffsetY = previewDrag.startOffsetY + (deltaY / (previewDrag.panSignY * previewDrag.maxOffsetY));
        }
        updateSelectedSegment({
          offsetX: clamp(nextOffsetX, -1, 1),
          offsetY: clamp(nextOffsetY, -1, 1)
        });
      });

      window.addEventListener('pointerup', () => {
        if (previewDrag) {
          previewDrag = null;
        }
      });

      if (previewViewport) {
        previewViewport.addEventListener('wheel', (event) => {
          const segment = getSelectedSegment();
          if (!segment) return;
          event.preventDefault();
          const delta = event.deltaY > 0 ? -0.05 : 0.05;
          const nextScale = clamp(Number(segment.scale || 1) + delta, 1, 3);
          syncZoomInputs(nextScale);
          updateSelectedSegment({ scale: nextScale });
        }, { passive: false });
      }

      syncResolutionInputs();
      updatePreviewAspectRatio();
      syncSegmentInspector();

      const hasDraggedFiles = (event) => {
        if (!event.dataTransfer) return false;
        return Array.from(event.dataTransfer.types || []).includes('Files');
      };

      const setDropTarget = (element, active) => {
        if (!element) return;
        element.classList.toggle('is-drop-target', active);
      };

      const clearDropTargets = () => {
        setDropTarget(waveformRoot, false);
        setDropTarget(audioInputGroup, false);
        setDropTarget(imageLibraryGrid, false);
        setDropTarget(timelineSegments, false);
      };

      const handleAudioDrop = (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        const file = findAudioFile(event.dataTransfer ? event.dataTransfer.files : null);
        if (file) {
          loadAudioFile(file);
        }
        clearDropTargets();
      };

      const handleImageFileDrop = (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
        const files = findImageFiles(event.dataTransfer ? event.dataTransfer.files : null);
        if (files.length) {
          addImageFilesToLibrary(files);
        }
        clearDropTargets();
      };

      window.addEventListener('dragend', clearDropTargets);
      window.addEventListener('dragover', (event) => {
        if (!hasDraggedFiles(event)) return;
        event.preventDefault();
      });
      window.addEventListener('drop', (event) => {
        if (hasDraggedFiles(event)) {
          event.preventDefault();
        }
        clearDropTargets();
      });

      audioInput.addEventListener('change', () => {
        const file = audioInput.files && audioInput.files[0];
        loadAudioFile(file);
      });

      if (waveformRoot) {
        waveformRoot.addEventListener('dragover', (event) => {
          if (!hasDraggedFiles(event)) return;
          event.preventDefault();
          setDropTarget(waveformRoot, true);
        });
        waveformRoot.addEventListener('dragleave', (event) => {
          const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
          if (related && waveformRoot.contains(related)) return;
          setDropTarget(waveformRoot, false);
        });
        waveformRoot.addEventListener('drop', handleAudioDrop);
      }

      if (audioInputGroup) {
        audioInputGroup.addEventListener('dragover', (event) => {
          if (!hasDraggedFiles(event)) return;
          event.preventDefault();
          setDropTarget(audioInputGroup, true);
        });
        audioInputGroup.addEventListener('dragleave', (event) => {
          const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
          if (related && audioInputGroup.contains(related)) return;
          setDropTarget(audioInputGroup, false);
        });
        audioInputGroup.addEventListener('drop', handleAudioDrop);
      }

      if (imageUploadBtn && imageUploadInput) {
        imageUploadBtn.addEventListener('click', () => {
          imageUploadInput.click();
        });

        imageUploadInput.addEventListener('change', () => {
          const files = findImageFiles(imageUploadInput.files);
          addImageFilesToLibrary(files);
          imageUploadInput.value = '';
        });
      }

      if (imageLibraryGrid) {
        imageLibraryGrid.addEventListener('dragover', (event) => {
          if (!hasDraggedFiles(event)) return;
          event.preventDefault();
          setDropTarget(imageLibraryGrid, true);
        });
        imageLibraryGrid.addEventListener('dragleave', (event) => {
          const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
          if (related && imageLibraryGrid.contains(related)) return;
          setDropTarget(imageLibraryGrid, false);
        });
        imageLibraryGrid.addEventListener('drop', handleImageFileDrop);
      }

      if (addSegmentBtn) {
        addSegmentBtn.addEventListener('click', () => {
          if (!selectedImageId) {
            setImageStatus('Select an image before adding a segment.');
            return;
          }
          const { duration } = getTrimRange();
          if (!duration) {
            setImageStatus('Load audio and set a trim range first.');
            return;
          }
          normalizeSegments();
          const lastEnd = segments.length ? segments[segments.length - 1].end : 0;
          const created = addTimelineSegmentAt(selectedImageId, clamp(lastEnd, 0, duration));
          if (!created) {
            setImageStatus('Timeline is full.');
          }
        });
      }

      if (clearSegmentsBtn) {
        clearSegmentsBtn.addEventListener('click', () => {
          segments = [];
          selectedSegmentId = null;
          renderTimeline();
          queueProjectSave();
        });
      }

      if (syncTrimBtn) {
        syncTrimBtn.addEventListener('click', () => {
          updateVideoDuration();
        });
      }

      if (timelineSegments) {
        const getDraggedImageId = (event) => {
          if (!event.dataTransfer) return '';
          return event.dataTransfer.getData(IMAGE_DRAG_MIME) || event.dataTransfer.getData('text/plain') || '';
        };

        timelineSegments.addEventListener('dragover', (event) => {
          const imageId = getDraggedImageId(event);
          if (!imageId) return;
          event.preventDefault();
          if (event.dataTransfer) {
            event.dataTransfer.dropEffect = 'copy';
          }
          setDropTarget(timelineSegments, true);
        });

        timelineSegments.addEventListener('dragleave', (event) => {
          const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
          if (related && timelineSegments.contains(related)) return;
          setDropTarget(timelineSegments, false);
        });

        timelineSegments.addEventListener('drop', (event) => {
          const imageId = getDraggedImageId(event);
          if (!imageId) return;
          event.preventDefault();
          setDropTarget(timelineSegments, false);
          const rect = timelineSegments.getBoundingClientRect();
          const width = timelineSegments.clientWidth || rect.width;
          if (!width) return;
          const { duration } = getTrimRange();
          const ratio = clamp((event.clientX - rect.left) / width, 0, 1);
          const created = addTimelineSegmentAt(imageId, ratio * duration);
          if (!created) return;
          selectedImageId = imageId;
          renderImageLibrary();
          setImageStatus('Segment added from asset.');
        });

        timelineSegments.addEventListener('pointerdown', (event) => {
          const targetElement = event.target instanceof Element ? event.target : null;
          const target = targetElement ? targetElement.closest('.timeline-segment') : null;
          if (!target) return;
          const handle = targetElement ? targetElement.closest('.segment-handle') : null;
          const mode = handle ? handle.dataset.handle : 'move';
          const segment = segments.find((item) => item.id === target.dataset.segmentId);
          if (!segment) return;
          setSelectedSegment(segment.id, false);
          const { duration } = getTrimRange();
          if (!duration) return;
          const width = timelineSegments.clientWidth || (timelineTracks ? timelineTracks.clientWidth : 0);
          if (!width) return;
          dragState = {
            id: segment.id,
            mode,
            startX: event.clientX,
            startStart: segment.start,
            startEnd: segment.end,
            duration,
            pxPerSec: width / duration
          };
          target.classList.add('is-dragging');
          target.setPointerCapture(event.pointerId);
        });
      }

      window.addEventListener('pointermove', (event) => {
        if (!dragState) return;
        const segment = segments.find((item) => item.id === dragState.id);
        if (!segment) return;
        const delta = (event.clientX - dragState.startX) / dragState.pxPerSec;
        const duration = dragState.duration;
        const sorted = [...segments].sort((a, b) => a.start - b.start);
        const index = sorted.findIndex((item) => item.id === dragState.id);
        const prev = index > 0 ? sorted[index - 1] : null;
        const next = index >= 0 && index < sorted.length - 1 ? sorted[index + 1] : null;
        const minStart = prev ? prev.end : 0;
        const maxEnd = next ? next.start : duration;
        let newStart = dragState.startStart;
        let newEnd = dragState.startEnd;

        if (dragState.mode === 'move') {
          const length = dragState.startEnd - dragState.startStart;
          newStart = clamp(dragState.startStart + delta, minStart, maxEnd - length);
          newEnd = newStart + length;
        } else if (dragState.mode === 'start') {
          newStart = clamp(dragState.startStart + delta, minStart, newEnd - MIN_SEGMENT_DURATION);
        } else if (dragState.mode === 'end') {
          newEnd = clamp(dragState.startEnd + delta, newStart + MIN_SEGMENT_DURATION, maxEnd);
        }

        segment.start = newStart;
        segment.end = newEnd;
        renderTimeline();
      });

      window.addEventListener('pointerup', () => {
        if (dragState) {
          dragState = null;
          queueProjectSave();
        }
      });

      renderImageLibrary();
      restoreProjectSnapshot();

      const resolveName = () => {
        return 'edited.m4a';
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
        } else {
          renderProgress.style.width = '100%';
          setTimeout(() => {
            renderProgress.style.width = '0%';
          }, 300);
        }
      };

      const updateProgressBar = (bar, value) => {
        if (!bar) return;
        bar.style.width = value + '%';
      };

      const handleExportWorkerFailure = (message) => {
        console.error(message);
        if (status) status.textContent = message;
        if (videoStatus) videoStatus.textContent = message;
        setOutputState('');
        setRenderingState(false);
        setVideoOutputState('');
        setVideoRenderingState(false);
      };

      exportWorker.addEventListener('error', (event) => {
        handleExportWorkerFailure('Export worker error: ' + (event.message || 'Unknown error'));
      });

      exportWorker.addEventListener('messageerror', () => {
        handleExportWorkerFailure('Export worker message error');
      });

      const requestGeminiImage = async (path, payload) => {
        const response = await fetch(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || 'Request failed');
        }
        return response.json();
      };

      const resolveVideoName = () => {
        return 'music-video.mp4';
      };

      if (renderBtn) {
        renderBtn.addEventListener('click', () => {
          if (form && form.requestSubmit) {
            form.requestSubmit();
          } else if (form) {
            form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        });
      }

      if (generateImageBtn) {
        generateImageBtn.addEventListener('click', async () => {
          const prompt = (imagePrompt && imagePrompt.value || '').trim();
          if (!prompt) {
            setImageStatus('Enter a prompt to generate.');
            return;
          }
          setImageStatus('Generating image...');
          try {
            const data = await requestGeminiImage('/api/image/generate', { prompt });
            if (!data || !data.imageBase64) {
              setImageStatus('No image returned.');
              return;
            }
            const name = 'gemini_' + Date.now() + '.png';
            const mimeType = data.mimeType || 'image/png';
            const file = base64ToFile(data.imageBase64, mimeType, name);
            const src = URL.createObjectURL(file);
            addImageToLibrary({
              id: 'img_' + Date.now(),
              name,
              mimeType,
              src,
              file
            });
            setImageStatus('Image added to library.');
          } catch (err) {
            setImageStatus('Failed: ' + (err.message || 'Unknown error'));
          }
        });
      }

      if (editImageBtn) {
        editImageBtn.addEventListener('click', async () => {
          const prompt = (imagePrompt && imagePrompt.value || '').trim();
          if (!prompt) {
            setImageStatus('Enter a prompt to edit.');
            return;
          }
          const image = imageLibrary.find((item) => item.id === selectedImageId);
          if (!image || !image.file) {
            setImageStatus('Select an image to edit.');
            return;
          }
          setImageStatus('Editing image...');
          try {
            const base64 = await fileToBase64(image.file);
            const payload = {
              prompt,
              imageBase64: base64,
              mimeType: image.mimeType || image.file.type || 'image/png'
            };
            const data = await requestGeminiImage('/api/image/edit', payload);
            if (!data || !data.imageBase64) {
              setImageStatus('No image returned.');
              return;
            }
            const name = 'gemini_edit_' + Date.now() + '.png';
            const mimeType = data.mimeType || 'image/png';
            const file = base64ToFile(data.imageBase64, mimeType, name);
            const src = URL.createObjectURL(file);
            addImageToLibrary({
              id: 'img_' + Date.now(),
              name,
              mimeType,
              src,
              file
            });
            setImageStatus('Edited image added.');
          } catch (err) {
            setImageStatus('Failed: ' + (err.message || 'Unknown error'));
          }
        });
      }

      if (videoForm) {
        videoForm.addEventListener('submit', async (event) => {
          event.preventDefault();
          if (videoStatus) {
            videoStatus.textContent = 'Rendering...';
          }
          setVideoOutputState('processing');
          setVideoRenderingState(true);
          if (videoPreview) videoPreview.hidden = true;
          if (videoDownload) videoDownload.hidden = true;

          if (region) {
            startInput.value = region.start.toFixed(2);
            endInput.value = region.end.toFixed(2);
          }

          const audioFile = activeAudioFile;
          if (!audioFile) {
            if (videoStatus) videoStatus.textContent = 'Missing audio file';
            setVideoOutputState('');
            setVideoRenderingState(false);
            return;
          }

          const { start, end, duration } = getTrimRange();
          if (!duration) {
            if (videoStatus) videoStatus.textContent = 'Invalid trim range';
            setVideoOutputState('');
            setVideoRenderingState(false);
            return;
          }

          normalizeSegments();
          if (!segments.length) {
            if (videoStatus) videoStatus.textContent = 'Add at least one segment';
            setVideoOutputState('');
            setVideoRenderingState(false);
            return;
          }

          try {
            const blob = await renderVideoMp4(
              {
                audioFile,
                start,
                duration,
                fadeIn: Number(fadeInInput.value || 0),
                fadeOut: Number(fadeOutInput.value || 0),
                segments,
                timelineFit: timelineFit ? timelineFit.value : 'extend_last',
                resolution: (() => {
                  const { width, height } = resolvePreviewResolution();
                  return width + 'x' + height;
                })(),
                fps: Number(videoFps ? videoFps.value : 30)
              },
              (progress) => {
                updateProgressBar(videoRenderProgress, progress);
                if (videoStatus) {
                  videoStatus.textContent = 'Rendering... ' + progress + '%';
                }
              }
            );
            const url = URL.createObjectURL(blob);
            if (videoPreview) {
              videoPreview.src = url;
              videoPreview.hidden = false;
            }
            if (previewCanvas) {
              previewCanvas.hidden = true;
            }
            if (previewPlaceholder) {
              previewPlaceholder.classList.add('hidden');
            }

            if (videoDownload) {
              videoDownload.href = url;
              videoDownload.download = resolveVideoName();
              videoDownload.hidden = false;
            }

            if (videoStatus) videoStatus.textContent = 'Done';
            setVideoOutputState('ready');
          } catch (err) {
            if (videoStatus) {
              videoStatus.textContent = 'Error: ' + (err.message || 'Unknown error');
            }
            setVideoOutputState('');
          } finally {
            setVideoRenderingState(false);
          }
        });
      }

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

        const audioFile = activeAudioFile;
        if (!audioFile) {
          status.textContent = 'Missing audio file';
          setOutputState('');
          setRenderingState(false);
          return;
        }

        const { start, duration } = getTrimRange();
        if (!duration) {
          status.textContent = 'Invalid trim range';
          setOutputState('');
          setRenderingState(false);
          return;
        }

        try {
          const blob = await renderAudioM4a(
            {
              file: audioFile,
              start,
              duration,
              fadeIn: Number(fadeInInput.value || 0),
              fadeOut: Number(fadeOutInput.value || 0)
            },
            (progress) => {
              updateProgressBar(renderProgress, progress);
              status.textContent = 'Rendering... ' + progress + '%';
            }
          );
          const url = URL.createObjectURL(blob);
          preview.src = url;
          preview.hidden = false;

          download.href = url;
          download.download = resolveName();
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

const SUPPORTED_RESOLUTIONS = ['1080x1920', '1920x1080', '1080x1080'] as const;
const SUPPORTED_FPS = [24, 30, 60] as const;
const SUPPORTED_TIMELINE_FITS = ['extend_last', 'fill_black', 'error'] as const;

type VideoResolution = string;
type TimelineFit = (typeof SUPPORTED_TIMELINE_FITS)[number];

type ReadFileResult = Awaited<ReturnType<ISandbox['readFile']>>;

type EditOptions = {
  inputPath: string;
  outputPath: string;
  start: number;
  duration: number;
  filter: string;
  format: OutputFormat;
};

type VideoSegment = {
  id: string;
  start: number;
  end: number;
  imageId: string;
  fit?: 'cover' | 'contain';
  scale?: number;
  offsetX?: number;
  offsetY?: number;
};

type RenderSegment = {
  start: number;
  end: number;
  type: 'image' | 'color';
  imageId?: string;
  fit?: 'cover' | 'contain';
  scale?: number;
  offsetX?: number;
  offsetY?: number;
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

function clampNumber(value: unknown, min: number, max: number, fallback = min): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, parsed));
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

function normalizeResolution(
  value: FormDataValue | null,
  widthValue?: FormDataValue | null,
  heightValue?: FormDataValue | null
): VideoResolution {
  const fallback = '1080x1920';
  if (typeof value === 'string' && value !== 'custom') {
    if (SUPPORTED_RESOLUTIONS.includes(value as (typeof SUPPORTED_RESOLUTIONS)[number])) {
      return value;
    }
    if (/^\\d+x\\d+$/.test(value)) {
      return value;
    }
  }
  const width = toNumber(widthValue || null, 0);
  const height = toNumber(heightValue || null, 0);
  if (width > 0 && height > 0) {
    return `${Math.round(width)}x${Math.round(height)}`;
  }
  return fallback;
}

function normalizeFps(value: FormDataValue | null): number {
  if (typeof value !== 'string') {
    return 30;
  }
  const parsed = Number(value);
  if (SUPPORTED_FPS.includes(parsed as (typeof SUPPORTED_FPS)[number])) {
    return parsed;
  }
  return 30;
}

function normalizeTimelineFit(value: FormDataValue | null): TimelineFit {
  if (typeof value !== 'string') {
    return 'extend_last';
  }
  if (value === 'extend_last' || value === 'fill_black' || value === 'error') {
    return value;
  }
  return 'extend_last';
}

function parseSegments(value: FormDataValue | null): VideoSegment[] {
  if (typeof value !== 'string') {
    return [];
  }
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map((item): VideoSegment => {
        const segmentFit: 'cover' | 'contain' = item?.fit === 'contain' ? 'contain' : 'cover';
        return {
          id: String(item?.id || ''),
          start: Number(item?.start),
          end: Number(item?.end),
          imageId: String(item?.imageId || ''),
          fit: segmentFit,
          scale: Number(item?.scale),
          offsetX: Number(item?.offsetX),
          offsetY: Number(item?.offsetY)
        };
      })
      .filter((segment) => Number.isFinite(segment.start) && Number.isFinite(segment.end) && segment.imageId);
  } catch {
    return [];
  }
}

function resolutionSize(value: VideoResolution): { width: number; height: number } {
  const [width, height] = value.split('x').map((part) => Number(part));
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    return { width: 1080, height: 1920 };
  }
  return { width, height };
}

function imageExtensionFromFile(file: File): string {
  const fromName = extensionFromName(file.name);
  if (fromName) {
    return fromName;
  }
  switch (file.type) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return 'png';
  }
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

function buildRenderSegments(
  segments: VideoSegment[],
  duration: number,
  fit: TimelineFit
): { segments: RenderSegment[]; error?: string } {
  const normalized = segments
    .map((segment) => {
      const start = Math.max(0, segment.start);
      const end = Math.min(duration, segment.end);
      const segmentFit: 'cover' | 'contain' = segment.fit === 'contain' ? 'contain' : 'cover';
      const scale = clampNumber(segment.scale, 1, 3, 1);
      const offsetX = clampNumber(segment.offsetX, -1, 1, 0);
      const offsetY = clampNumber(segment.offsetY, -1, 1, 0);
      return { ...segment, start, end, fit: segmentFit, scale, offsetX, offsetY };
    })
    .filter((segment) => segment.end > segment.start)
    .sort((a, b) => a.start - b.start);

  if (!normalized.length) {
    return { segments: [], error: 'No segments provided' };
  }

  const rendered: RenderSegment[] = [];
  let cursor = 0;

  for (const segment of normalized) {
    let start = segment.start;
    let end = segment.end;

    if (start > cursor) {
      if (fit === 'error') {
        return { segments: [], error: 'Timeline has gaps' };
      }
      if (fit === 'fill_black') {
        rendered.push({ start: cursor, end: start, type: 'color' });
      }
      if (fit === 'extend_last') {
        if (rendered.length === 0) {
          start = cursor;
        } else {
          rendered[rendered.length - 1].end = start;
        }
      }
    }

    if (start < cursor) {
      start = cursor;
      if (end <= start) {
        continue;
      }
    }

    rendered.push({
      start,
      end,
      type: 'image',
      imageId: segment.imageId,
      fit: segment.fit,
      scale: segment.scale,
      offsetX: segment.offsetX,
      offsetY: segment.offsetY
    });
    cursor = end;
  }

  if (cursor < duration) {
    if (fit === 'error') {
      return { segments: [], error: 'Timeline has gaps' };
    }
    if (fit === 'fill_black') {
      rendered.push({ start: cursor, end: duration, type: 'color' });
    }
    if (fit === 'extend_last' && rendered.length > 0) {
      rendered[rendered.length - 1].end = duration;
    }
  }

  return { segments: rendered.filter((segment) => segment.end > segment.start) };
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

function buildVideoCommand(options: {
  audioPath: string;
  outputPath: string;
  segments: RenderSegment[];
  imagePaths: Map<string, string>;
  width: number;
  height: number;
  fps: number;
  audioFilter: string;
  start: number;
  duration: number;
}): string {
  const parts: string[] = ['ffmpeg', '-y'];
  options.segments.forEach((segment) => {
    const segmentDuration = Math.max(0.01, segment.end - segment.start).toFixed(3);
    if (segment.type === 'image') {
      const imagePath = options.imagePaths.get(segment.imageId || '') || '';
      parts.push('-loop', '1', '-t', segmentDuration, '-i', shellEscape(imagePath));
    } else {
      parts.push(
        '-f',
        'lavfi',
        '-t',
        segmentDuration,
        '-i',
        `color=c=black:s=${options.width}x${options.height}`
      );
    }
  });

  if (options.start > 0) {
    parts.push('-ss', options.start.toString());
  }
  if (options.duration > 0) {
    parts.push('-t', options.duration.toString());
  }
  parts.push('-i', shellEscape(options.audioPath));

  const filterParts: string[] = [];
  options.segments.forEach((segment, index) => {
    const fit = segment.fit === 'contain' ? 'contain' : 'cover';
    const scale = clampNumber(segment.scale, 1, 3, 1).toFixed(3);
    const offsetX = clampNumber(segment.offsetX, -1, 1, 0).toFixed(3);
    const offsetY = clampNumber(segment.offsetY, -1, 1, 0).toFixed(3);
    const scaleExpr = fit === 'contain'
      ? `min(${options.width}/iw,${options.height}/ih)`
      : `max(${options.width}/iw,${options.height}/ih)`;
    const scaleFilter = `scale=iw*${scaleExpr}*${scale}:ih*${scaleExpr}*${scale}`;
    const cropW = `if(gt(iw,${options.width}),${options.width},iw)`;
    const cropH = `if(gt(ih,${options.height}),${options.height},ih)`;
    const cropX = `if(gt(iw,${options.width}),(iw-${options.width})/2+(${offsetX})*(iw-${options.width})/2,0)`;
    const cropY = `if(gt(ih,${options.height}),(ih-${options.height})/2+(${offsetY})*(ih-${options.height})/2,0)`;
    const padX = `(ow-iw)/2+(${offsetX})*(ow-iw)/2`;
    const padY = `(oh-ih)/2+(${offsetY})*(oh-ih)/2`;
    filterParts.push(
      `[${index}:v]${scaleFilter},` +
        `crop=w=${cropW}:h=${cropH}:x=${cropX}:y=${cropY},` +
        `pad=${options.width}:${options.height}:x=${padX}:y=${padY},` +
        `format=yuv420p[v${index}]`
    );
  });
  const concatInputs = options.segments.map((_segment, index) => `[v${index}]`).join('');
  filterParts.push(`${concatInputs}concat=n=${options.segments.length}:v=1:a=0[vout]`);
  parts.push('-filter_complex', shellEscape(filterParts.join(';')));
  parts.push('-map', '[vout]');
  const audioIndex = options.segments.length;
  parts.push('-map', `${audioIndex}:a`);

  if (options.audioFilter) {
    parts.push('-af', shellEscape(options.audioFilter));
  }

  parts.push(
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-r',
    options.fps.toString(),
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-shortest'
  );
  parts.push(shellEscape(options.outputPath));
  return parts.join(' ');
}

async function requestGeminiImage(
  env: Env,
  prompt: string,
  imageBase64?: string,
  mimeType?: string
): Promise<{ mimeType: string; imageBase64: string }> {
  if (!env.GEMINI_API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }
  const model = env.GEMINI_IMAGE_MODEL || 'gemini-3-pro-image-preview';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const parts: Array<Record<string, unknown>> = [];
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: mimeType || 'image/png',
        data: imageBase64
      }
    });
  }
  parts.push({ text: prompt });

  const body = {
    contents: [
      {
        role: 'user',
        parts
      }
    ],
    generationConfig: {
      responseMimeType: 'image/png'
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Gemini request failed');
  }

  const data = (await response.json()) as any;
  const partsOut = data?.candidates?.[0]?.content?.parts || [];
  for (const part of partsOut) {
    const inline = part.inlineData || part.inline_data;
    if (inline?.data) {
      return {
        imageBase64: inline.data,
        mimeType: inline.mimeType || inline.mime_type || 'image/png'
      };
    }
  }

  throw new Error('No image returned');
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

class GeminiImageService {
  // Design doc: docs/PRODUCT_CONCEPT.md
  // Related: AUDIO_EDITOR_HTML, AudioEditor, VideoEditor.
  private env: Env;

  constructor(env: Env) {
    this.env = env;
  }

  async handleGenerate(request: Request): Promise<Response> {
    let body: { prompt?: string };
    try {
      body = await request.json();
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) {
      return new Response('Missing prompt', { status: 400 });
    }

    try {
      const result = await requestGeminiImage(this.env, prompt);
      return Response.json({
        success: true,
        mimeType: result.mimeType,
        imageBase64: result.imageBase64
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini error';
      return new Response(message, { status: 500 });
    }
  }

  async handleEdit(request: Request): Promise<Response> {
    let body: { prompt?: string; imageBase64?: string; mimeType?: string };
    try {
      body = await request.json();
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt || !body.imageBase64) {
      return new Response('Missing prompt or image', { status: 400 });
    }

    try {
      const result = await requestGeminiImage(this.env, prompt, body.imageBase64, body.mimeType);
      return Response.json({
        success: true,
        mimeType: result.mimeType,
        imageBase64: result.imageBase64
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gemini error';
      return new Response(message, { status: 500 });
    }
  }
}

class VideoEditor {
  // Design doc: docs/PRODUCT_CONCEPT.md
  // Related: AUDIO_EDITOR_HTML, AudioEditor, buildVideoCommand().
  private sandbox: ISandbox;

  constructor(sandbox: ISandbox) {
    this.sandbox = sandbox;
  }

  async handleVideo(request: Request): Promise<Response> {
    const formData = await request.formData();
    const audio = formData.get('audio');

    if (!(audio instanceof File)) {
      return new Response('Missing audio file', { status: 400 });
    }

    const start = Math.max(0, toNumber(formData.get('start'), 0));
    const end = Math.max(0, toNumber(formData.get('end'), 0));
    const fadeIn = Math.max(0, toNumber(formData.get('fadeIn'), 0));
    const fadeOut = Math.max(0, toNumber(formData.get('fadeOut'), 0));
    const duration = end > start ? end - start : 0;
    if (!duration) {
      return new Response('Invalid duration', { status: 400 });
    }

    const timelineFit = normalizeTimelineFit(formData.get('timelineFit'));
    const resolution = normalizeResolution(
      formData.get('resolution'),
      formData.get('resolutionWidth'),
      formData.get('resolutionHeight')
    );
    const fps = normalizeFps(formData.get('fps'));
    const segments = parseSegments(formData.get('segments'));
    if (!segments.length) {
      return new Response('Missing segments', { status: 400 });
    }

    const renderResult = buildRenderSegments(segments, duration, timelineFit);
    if (renderResult.error) {
      return new Response(renderResult.error, { status: 400 });
    }

    const inputExt = extensionFromName(audio.name);
    const inputPath = `/workspace/audio${inputExt ? `.${inputExt}` : ''}`;
    const audioBuffer = await audio.arrayBuffer();
    await this.sandbox.writeFile(inputPath, arrayBufferToBase64(audioBuffer), { encoding: 'base64' });

    const imagePaths = new Map<string, string>();
    for (const segment of renderResult.segments) {
      if (segment.type !== 'image') {
        continue;
      }
      const imageId = segment.imageId || '';
      if (imagePaths.has(imageId)) {
        continue;
      }
      const imageFile = formData.get(`image_${imageId}`);
      if (!(imageFile instanceof File)) {
        return new Response(`Missing image: ${imageId}`, { status: 400 });
      }
      const safeId = imageId.replace(/[^a-zA-Z0-9_-]/g, '') || 'image';
      const ext = imageExtensionFromFile(imageFile);
      const imagePath = `/workspace/${safeId}.${ext}`;
      const buffer = await imageFile.arrayBuffer();
      await this.sandbox.writeFile(imagePath, arrayBufferToBase64(buffer), { encoding: 'base64' });
      imagePaths.set(imageId, imagePath);
    }

    const { width, height } = resolutionSize(resolution);
    const outputPath = '/workspace/output.mp4';
    const filter = buildFadeFilter(fadeIn, fadeOut, duration);
    const command = buildVideoCommand({
      audioPath: inputPath,
      outputPath,
      segments: renderResult.segments,
      imagePaths,
      width,
      height,
      fps,
      audioFilter: filter,
      start,
      duration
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
    const outputName = 'music-video.mp4';

    return new Response(bytes, {
      headers: {
        'Content-Type': 'video/mp4',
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

    if (request.method === 'POST' && url.pathname === '/api/image/generate') {
      const service = new GeminiImageService(env);
      return service.handleGenerate(request);
    }

    if (request.method === 'POST' && url.pathname === '/api/image/edit') {
      const service = new GeminiImageService(env);
      return service.handleEdit(request);
    }

    if (request.method === 'POST' && url.pathname === '/api/video') {
      const sandbox = getSandbox(env.Sandbox, 'audio-editor');
      const editor = new VideoEditor(sandbox);
      return editor.handleVideo(request);
    }

    return new Response('Not Found', { status: 404 });
  }
};

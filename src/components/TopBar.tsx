import { useEditorActions } from '../editor/hooks/use-editor-actions';

export function TopBar() {
  const { renderAudio, renderVideo } = useEditorActions();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <a href="#" className="logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            </svg>
          </div>
          <span className="logo-text">
            MV<span>Canvas</span>
          </span>
        </a>
      </div>
      <div className="topbar-center">
        <span className="file-name" id="file-meta">
          No file loaded
        </span>
      </div>
      <div className="topbar-right">
        <button type="button" id="render-btn" className="btn-primary render-btn" onClick={() => void renderAudio()}>
          <svg viewBox="0 0 24 24">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
          </svg>
          <span id="render-text">Export Audio</span>
          <div className="progress-bar" id="render-progress" />
        </button>
        <button type="button" id="video-render-btn" className="btn-primary render-btn" onClick={() => void renderVideo()}>
          <svg viewBox="0 0 24 24">
            <path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z" />
          </svg>
          <span id="video-render-text">Export Video</span>
          <div className="progress-bar" id="video-render-progress" />
        </button>
      </div>
    </header>
  );
}

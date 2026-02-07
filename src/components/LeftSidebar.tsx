import { useEffect, useState } from 'react';
import { useEditorActions } from '../editor/hooks/use-editor-actions';

export function LeftSidebar() {
  const { setSidebarPanel } = useEditorActions();
  const [activePanel, setActivePanel] = useState('audio');

  useEffect(() => {
    setSidebarPanel('audio');
  }, [setSidebarPanel]);

  const switchPanel = (panel: string) => {
    setActivePanel(panel);
    setSidebarPanel(panel);
  };

  return (
    <nav className="sidebar">
      <button
        type="button"
        className={`sidebar-btn${activePanel === 'audio' ? ' active' : ''}`}
        data-panel="audio"
        title="Audio"
        onClick={() => switchPanel('audio')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
        </svg>
        <span>Audio</span>
      </button>
      <button
        type="button"
        className={`sidebar-btn${activePanel === 'images' ? ' active' : ''}`}
        data-panel="images"
        title="Images"
        onClick={() => switchPanel('images')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
        </svg>
        <span>Images</span>
      </button>
      <button
        type="button"
        className={`sidebar-btn${activePanel === 'ai' ? ' active' : ''}`}
        data-panel="ai"
        title="AI Generate"
        onClick={() => switchPanel('ai')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z" />
        </svg>
        <span>AI</span>
      </button>
      <div className="sidebar-divider" />
      <button
        type="button"
        className={`sidebar-btn${activePanel === 'settings' ? ' active' : ''}`}
        data-panel="settings"
        title="Settings"
        onClick={() => switchPanel('settings')}
      >
        <svg viewBox="0 0 24 24">
          <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
        </svg>
        <span>Settings</span>
      </button>
    </nav>
  );
}

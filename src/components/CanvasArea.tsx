import { useRef, type DragEvent, type FormEvent, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from 'react';
import { useEditorActions } from '../editor/hooks/use-editor-actions';

export function CanvasArea() {
  const {
    ingestAudioFiles,
    hasDraggedFiles,
    playTrimmed,
    stopPlayback,
    skipBack,
    skipForward,
    setPlaybackVolume,
    setWaveformZoom,
    handlePreviewPointerDown,
    handlePreviewWheel,
    handleTimelineDragOver,
    handleTimelineDragLeave,
    handleTimelineDrop,
    handleTimelinePointerDown,
    addTimelineSegment,
    clearTimelineSegments
  } = useEditorActions();
  const waveformRef = useRef<HTMLDivElement | null>(null);

  const clearWaveformDropTarget = () => {
    if (!waveformRef.current) {
      return;
    }
    waveformRef.current.classList.remove('is-drop-target');
  };

  const handleWaveformDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    waveformRef.current?.classList.add('is-drop-target');
  };

  const handleWaveformDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (related && waveformRef.current?.contains(related)) {
      return;
    }
    clearWaveformDropTarget();
  };

  const handleWaveformDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    ingestAudioFiles(event.dataTransfer.files);
    clearWaveformDropTarget();
  };

  const handleVolumeInput = (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    setPlaybackVolume(Number(input.value || 1));
  };

  const handleZoomInput = (event: FormEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    setWaveformZoom(Number(input.value || 0));
  };

  const handlePreviewCanvasPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    handlePreviewPointerDown(event.nativeEvent);
  };

  const handlePreviewViewportWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    handlePreviewWheel(event.nativeEvent);
  };

  const handleTimelineSegmentsDragOver = (event: DragEvent<HTMLDivElement>) => {
    handleTimelineDragOver(event.nativeEvent);
  };

  const handleTimelineSegmentsDragLeave = (event: DragEvent<HTMLDivElement>) => {
    handleTimelineDragLeave(event.nativeEvent);
  };

  const handleTimelineSegmentsDrop = (event: DragEvent<HTMLDivElement>) => {
    handleTimelineDrop(event.nativeEvent);
  };

  const handleTimelineSegmentsPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    handleTimelinePointerDown(event.nativeEvent);
  };

  return (
    <main className="canvas-area">
      <div className="canvas-toolbar">
        <div className="transport-controls">
          <button type="button" id="skip-back" className="btn-icon" aria-label="Skip back 5s" title="Skip back 5s" onClick={skipBack}>
            <svg viewBox="0 0 24 24">
              <path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z" />
            </svg>
          </button>
          <button type="button" id="play" className="play-btn" aria-label="Play/Pause" title="Play (Space)" onClick={playTrimmed}>
            <svg id="play-icon" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            <svg id="pause-icon" viewBox="0 0 24 24" style={{ display: 'none' }}>
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
            </svg>
          </button>
          <button type="button" id="stop" className="btn-icon" aria-label="Stop" title="Stop" onClick={stopPlayback}>
            <svg viewBox="0 0 24 24">
              <rect x="6" y="6" width="12" height="12" />
            </svg>
          </button>
          <button type="button" id="skip-forward" className="btn-icon" aria-label="Skip forward 5s" title="Skip forward 5s" onClick={skipForward}>
            <svg viewBox="0 0 24 24">
              <path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z" />
            </svg>
          </button>
        </div>
        <div className="time-display">
          <span className="current" id="current-time">
            0:00
          </span>{' '}
          / <span id="total-time">0:00</span>
        </div>
        <div className="volume-control">
          <svg viewBox="0 0 24 24">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
          </svg>
          <input
            type="range"
            id="volume"
            min="0"
            max="1"
            step="0.01"
            defaultValue="1"
            aria-label="Volume"
            onInput={handleVolumeInput}
          />
        </div>
        <div className="zoom-control">
          <span>Zoom</span>
          <input id="zoom" type="range" min="0" max="200" defaultValue="0" aria-label="Zoom" onInput={handleZoomInput} />
        </div>
      </div>

      <div className="canvas-content">
        <div className="preview-container">
          <div className="preview-header">
            <span className="preview-label">Preview</span>
          </div>
          <div className="preview-viewport" onWheel={handlePreviewViewportWheel}>
            <canvas id="preview-canvas" aria-label="Preview" hidden onPointerDown={handlePreviewCanvasPointerDown} />
            <video id="video-preview" controls hidden />
            <div className="preview-placeholder" id="preview-placeholder">
              <svg viewBox="0 0 24 24">
                <path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z" />
              </svg>
              <div>Add images and play audio</div>
            </div>
          </div>
        </div>

        <div className="timeline-container" id="timeline-container">
          <div className="timeline-header">
            <span className="timeline-label">Timeline</span>
            <span className="timeline-duration" id="timeline-duration">
              0.00s
            </span>
            <div className="timeline-actions">
              <button type="button" id="add-segment" className="btn-icon" title="Add Segment" onClick={addTimelineSegment}>
                <svg viewBox="0 0 24 24">
                  <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                </svg>
              </button>
              <button type="button" id="clear-segments" className="btn-icon" title="Clear All" onClick={clearTimelineSegments}>
                <svg viewBox="0 0 24 24">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
                </svg>
              </button>
            </div>
          </div>
          <div className="timeline-tracks" id="timeline-tracks">
            <div className="timeline-ruler" id="timeline-ruler" />
            <div className="timeline-body">
              <div className="timeline-track track-image">
                <div className="timeline-track-label">
                  <svg viewBox="0 0 24 24">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                  </svg>
                  Image
                </div>
                <div className="timeline-track-content">
                  <div
                    className="timeline-segments"
                    id="timeline-segments"
                    onDragOver={handleTimelineSegmentsDragOver}
                    onDragLeave={handleTimelineSegmentsDragLeave}
                    onDrop={handleTimelineSegmentsDrop}
                    onPointerDown={handleTimelineSegmentsPointerDown}
                  />
                </div>
              </div>
              <div className="timeline-track track-audio">
                <div className="timeline-track-label">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                  </svg>
                  Audio
                </div>
                <div className="timeline-track-content">
                  <canvas id="timeline-waveform" className="timeline-waveform-mini" />
                </div>
              </div>
              <div className="timeline-playhead" id="timeline-playhead" />
            </div>
          </div>
        </div>

        <div className="waveform-container">
          <div
            id="waveform"
            ref={waveformRef}
            onDragOver={handleWaveformDragOver}
            onDragLeave={handleWaveformDragLeave}
            onDrop={handleWaveformDrop}
          >
            <div className="waveform-loading hidden" id="waveform-loading">
              <div className="loader" />
            </div>
            <div className="waveform-hint" id="waveform-hint">
              Drop audio file
            </div>
          </div>
        </div>
        <span className="trim-badge hidden" id="trim-summary">
          Trim: --
        </span>
      </div>
    </main>
  );
}

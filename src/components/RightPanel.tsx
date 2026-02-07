import { useRef, type ChangeEvent, type DragEvent, type FormEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { useEditorActions } from '../editor/hooks/use-editor-actions';

export function RightPanel() {
  const {
    ingestAudioFiles,
    ingestImageFiles,
    hasDraggedFiles,
    handleImageLibraryClick,
    handleImageLibraryDragStart,
    handleImageLibraryDragEnd,
    resetRegion,
    handleTrimInputChange,
    handleFadeInInputChange,
    handleFadeOutInputChange,
    handleFadeInRangeInput,
    handleFadeOutRangeInput,
    handleFadeChangeCommit,
    handleVideoResolutionChange,
    handleResolutionWidthInput,
    handleResolutionHeightInput,
    handleTimelineFitChange,
    handleVideoFpsChange,
    handleSegmentFitChange,
    handleSegmentZoomInput,
    handleSegmentZoomNumberInput,
    handleSegmentPosXInput,
    handleSegmentPosYInput,
    handleSegmentReset,
    generateImage,
    editImage,
    renderAudio,
    renderVideo
  } = useEditorActions();
  const audioDropRef = useRef<HTMLDivElement | null>(null);
  const imageLibraryRef = useRef<HTMLDivElement | null>(null);
  const imageUploadInputRef = useRef<HTMLInputElement | null>(null);

  const setDropTarget = (element: HTMLElement | null, active: boolean) => {
    if (!element) {
      return;
    }
    element.classList.toggle('is-drop-target', active);
  };

  const handleAudioInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    ingestAudioFiles(event.target.files);
  };

  const handleAudioDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    setDropTarget(audioDropRef.current, true);
  };

  const handleAudioDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (related && audioDropRef.current?.contains(related)) {
      return;
    }
    setDropTarget(audioDropRef.current, false);
  };

  const handleAudioDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    ingestAudioFiles(event.dataTransfer.files);
    setDropTarget(audioDropRef.current, false);
  };

  const handleImageUploadClick = () => {
    imageUploadInputRef.current?.click();
  };

  const handleImageInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    ingestImageFiles(event.target.files);
    event.target.value = '';
  };

  const handleImageDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    setDropTarget(imageLibraryRef.current, true);
  };

  const handleImageDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (related && imageLibraryRef.current?.contains(related)) {
      return;
    }
    setDropTarget(imageLibraryRef.current, false);
  };

  const handleImageDrop = (event: DragEvent<HTMLDivElement>) => {
    if (!hasDraggedFiles(event)) {
      return;
    }
    event.preventDefault();
    ingestImageFiles(event.dataTransfer.files);
    setDropTarget(imageLibraryRef.current, false);
  };

  const handleImageLibraryClickEvent = (event: ReactMouseEvent<HTMLDivElement>) => {
    handleImageLibraryClick(event.nativeEvent);
  };

  const handleImageLibraryDragStartEvent = (event: DragEvent<HTMLDivElement>) => {
    handleImageLibraryDragStart(event.nativeEvent);
  };

  const handleImageLibraryDragEndEvent = (event: DragEvent<HTMLDivElement>) => {
    handleImageLibraryDragEnd(event.nativeEvent);
  };

  const handleAudioRenderSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void renderAudio();
  };

  const handleVideoRenderSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void renderVideo();
  };

  return (
    <aside className="right-panel">
      <div className="panel-content">
        <form id="editor-form" onSubmit={handleAudioRenderSubmit}>
          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" /></svg>
              Audio Source
            </div>
            <div
              className="input-group"
              ref={audioDropRef}
              onDragOver={handleAudioDragOver}
              onDragLeave={handleAudioDragLeave}
              onDrop={handleAudioDrop}
            >
              <input id="audio" name="audio" type="file" accept="audio/*" onChange={handleAudioInputChange} />
            </div>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5z" /></svg>
              Trim Range
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Start (s)</label>
                <input id="start" name="start" type="number" step="0.01" defaultValue="0" onInput={handleTrimInputChange} />
              </div>
              <div className="input-group">
                <label>End (s)</label>
                <input id="end" name="end" type="number" step="0.01" defaultValue="0" onInput={handleTrimInputChange} />
              </div>
            </div>
            <div className="input-group">
              <label>Duration</label>
              <input id="duration" name="duration" type="number" step="0.01" defaultValue="0" disabled />
            </div>
            <button type="button" id="reset-region" className="btn-secondary btn-full" onClick={resetRegion}>Reset to Full Length</button>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24"><path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z" /></svg>
              Fade Effects
            </div>
            <div className="fade-control">
              <label>Fade In</label>
              <input
                id="fade-in-range"
                type="range"
                min="0"
                max="5"
                step="0.01"
                defaultValue="0"
                onInput={handleFadeInRangeInput}
                onChange={handleFadeChangeCommit}
              />
              <input
                id="fadeIn"
                name="fadeIn"
                type="number"
                step="0.01"
                defaultValue="0"
                onInput={handleFadeInInputChange}
                onChange={handleFadeChangeCommit}
              />
            </div>
            <div className="fade-control">
              <label>Fade Out</label>
              <input
                id="fade-out-range"
                type="range"
                min="0"
                max="5"
                step="0.01"
                defaultValue="0"
                onInput={handleFadeOutRangeInput}
                onChange={handleFadeChangeCommit}
              />
              <input
                id="fadeOut"
                name="fadeOut"
                type="number"
                step="0.01"
                defaultValue="0"
                onInput={handleFadeOutInputChange}
                onChange={handleFadeChangeCommit}
              />
            </div>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
              Audio Format
            </div>
            <div className="input-group">
              <select name="format" defaultValue="m4a">
                <option value="m4a">M4A (AAC)</option>
              </select>
            </div>
          </div>
        </form>

        <div className="output-section" data-section="audio">
          <div className="output-header">
            <div className="output-led" id="output-led" />
            <span className="status" id="status">Ready</span>
          </div>
          <audio id="preview" controls hidden />
          <a id="download" className="download" href="#" hidden>
            <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
            Download audio
          </a>
        </div>

        <div className="panel-section" data-section="images">
          <div className="section-title">
            <svg viewBox="0 0 24 24"><path d="M3 5h18v14H3V5zm2 2v10h14V7H5zm2 2h4v2H7V9zm6 0h4v2h-4V9z" /></svg>
            Selected Segment
          </div>
          <div className="segment-inspector">
            <div className="input-group">
              <label>Fit</label>
              <select id="segment-fit" disabled defaultValue="cover" onChange={handleSegmentFitChange}>
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </div>
            <div className="input-group">
              <label>Zoom</label>
              <input
                id="segment-zoom"
                type="range"
                min="1"
                max="3"
                step="0.01"
                defaultValue="1"
                disabled
                onInput={handleSegmentZoomInput}
              />
              <input
                id="segment-zoom-number"
                type="number"
                min="1"
                max="3"
                step="0.01"
                defaultValue="1"
                disabled
                onInput={handleSegmentZoomNumberInput}
              />
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Position X</label>
                <input id="segment-pos-x" type="range" min="-100" max="100" step="1" defaultValue="0" disabled onInput={handleSegmentPosXInput} />
              </div>
              <div className="input-group">
                <label>Position Y</label>
                <input id="segment-pos-y" type="range" min="-100" max="100" step="1" defaultValue="0" disabled onInput={handleSegmentPosYInput} />
              </div>
            </div>
            <button type="button" id="segment-reset" className="btn-secondary btn-full" disabled onClick={handleSegmentReset}>Reset</button>
            <div className="note" id="segment-empty">Select a segment to edit.</div>
          </div>
        </div>

        <div className="panel-section" data-section="images">
          <div className="section-title">
            <svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" /></svg>
            Image Library
          </div>
          <input
            id="image-upload"
            ref={imageUploadInputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleImageInputChange}
          />
          <div
            className="image-library-grid"
            id="image-library"
            ref={imageLibraryRef}
            onDragOver={handleImageDragOver}
            onDragLeave={handleImageDragLeave}
            onDrop={handleImageDrop}
            onClick={handleImageLibraryClickEvent}
            onDragStart={handleImageLibraryDragStartEvent}
            onDragEnd={handleImageLibraryDragEndEvent}
          >
            <button type="button" id="image-upload-btn" className="upload-tile" onClick={handleImageUploadClick}>
              <svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" /></svg>
              Add
            </button>
          </div>
        </div>

        <div className="panel-section" data-section="ai">
          <div className="section-title">
            <svg viewBox="0 0 24 24"><path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9z" /></svg>
            AI Image
          </div>
          <div className="ai-panel">
            <div className="input-group">
              <label>Gemini API Key (BYOK)</label>
              <input id="gemini-api-key" type="password" placeholder="AIza..." autoComplete="off" />
            </div>
            <div className="input-group">
              <label>Model</label>
              <input id="gemini-model" defaultValue="gemini-2.0-flash-preview-image-generation" />
            </div>
            <div className="input-group">
              <textarea id="image-prompt" rows={2} placeholder="Describe the scene..." />
            </div>
            <div className="ai-actions">
              <button type="button" id="generate-image" className="btn-secondary" onClick={() => void generateImage()}>Generate</button>
              <button type="button" id="edit-image" className="btn-ghost" onClick={() => void editImage()}>Edit</button>
            </div>
            <div className="note" id="image-status">AI-generated images appear in library</div>
          </div>
        </div>

        <form id="video-form" onSubmit={handleVideoRenderSubmit}>
          <div className="panel-section" data-section="settings">
            <div className="section-title">
              <svg viewBox="0 0 24 24"><path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z" /></svg>
              Video Settings
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Resolution</label>
                <select id="video-resolution" name="resolution" defaultValue="1080x1920" onChange={handleVideoResolutionChange}>
                  <option value="1080x1920">1080x1920</option>
                  <option value="1920x1080">1920x1080</option>
                  <option value="1080x1080">1080x1080</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="input-group">
                <label>FPS</label>
                <select id="video-fps" name="fps" defaultValue="30" onChange={handleVideoFpsChange}>
                  <option value="30">30</option>
                  <option value="24">24</option>
                  <option value="60">60</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label>Timeline Fit</label>
              <select id="timeline-fit" name="timelineFit" defaultValue="extend_last" onChange={handleTimelineFitChange}>
                <option value="extend_last">Extend last image</option>
                <option value="fill_black">Fill gaps with black</option>
                <option value="error">Require full coverage</option>
              </select>
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Custom Width</label>
                <input
                  id="resolution-width"
                  name="resolutionWidth"
                  type="number"
                  min="64"
                  step="1"
                  defaultValue="1080"
                  disabled
                  onInput={handleResolutionWidthInput}
                />
              </div>
              <div className="input-group">
                <label>Custom Height</label>
                <input
                  id="resolution-height"
                  name="resolutionHeight"
                  type="number"
                  min="64"
                  step="1"
                  defaultValue="1920"
                  disabled
                  onInput={handleResolutionHeightInput}
                />
              </div>
            </div>
          </div>
        </form>

        <div className="output-section video-output" data-section="settings">
          <div className="output-header">
            <div className="output-led" id="video-output-led" />
            <span className="status" id="video-status">Ready</span>
          </div>
          <a id="video-download" className="download" href="#" hidden>
            <svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" /></svg>
            Download video
          </a>
        </div>
      </div>
    </aside>
  );
}

import type { GeneratedImage } from './types';

interface RightPanelProps {
  apiKey: string;
  model: string;
  prompt: string;
  imageStatus: string;
  isGenerating: boolean;
  images: GeneratedImage[];
  selectedImageId?: string;
  onApiKeyChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onPromptChange: (value: string) => void;
  onGenerate: () => void;
  onSelectImage: (id: string) => void;
}

export function RightPanel(props: RightPanelProps) {
  return (
    <aside className="right-panel">
      <div className="panel-content">
        <form id="editor-form">
          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
              Audio Source
            </div>
            <div className="input-group">
              <input id="audio" name="audio" type="file" accept="audio/*" />
            </div>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24">
                <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5z" />
              </svg>
              Trim Range
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Start (s)</label>
                <input id="start" name="start" type="number" step="0.01" defaultValue="0" />
              </div>
              <div className="input-group">
                <label>End (s)</label>
                <input id="end" name="end" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="input-group">
              <label>Duration</label>
              <input id="duration" name="duration" type="number" step="0.01" defaultValue="0" disabled />
            </div>
            <button type="button" id="reset-region" className="btn-secondary btn-full">
              Reset to Full Length
            </button>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24">
                <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z" />
              </svg>
              Fade Effects
            </div>
            <div className="fade-control">
              <label>Fade In</label>
              <input id="fade-in-range" type="range" min="0" max="5" step="0.01" defaultValue="0" />
              <input id="fadeIn" name="fadeIn" type="number" step="0.01" defaultValue="0" />
            </div>
            <div className="fade-control">
              <label>Fade Out</label>
              <input id="fade-out-range" type="range" min="0" max="5" step="0.01" defaultValue="0" />
              <input id="fadeOut" name="fadeOut" type="number" step="0.01" defaultValue="0" />
            </div>
          </div>

          <div className="panel-section" data-section="audio">
            <div className="section-title">
              <svg viewBox="0 0 24 24">
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
              </svg>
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
            <div className="output-led ready" id="output-led" />
            <span className="status" id="status">
              Ready
            </span>
          </div>
          <audio id="preview" controls hidden />
          <a id="download" className="download" href="#" hidden>
            <svg viewBox="0 0 24 24">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
            </svg>
            Download audio
          </a>
        </div>

        <div className="panel-section" data-section="images">
          <div className="section-title">
            <svg viewBox="0 0 24 24">
              <path d="M3 5h18v14H3V5zm2 2v10h14V7H5zm2 2h4v2H7V9zm6 0h4v2h-4V9z" />
            </svg>
            Selected Segment
          </div>
          <div className="segment-inspector">
            <div className="input-group">
              <label>Fit</label>
              <select id="segment-fit" disabled defaultValue="cover">
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </div>
            <div className="input-group">
              <label>Zoom</label>
              <input id="segment-zoom" type="range" min="1" max="3" step="0.01" defaultValue="1" disabled />
              <input
                id="segment-zoom-number"
                type="number"
                min="1"
                max="3"
                step="0.01"
                defaultValue="1"
                disabled
              />
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Position X</label>
                <input id="segment-pos-x" type="range" min="-100" max="100" step="1" defaultValue="0" disabled />
              </div>
              <div className="input-group">
                <label>Position Y</label>
                <input id="segment-pos-y" type="range" min="-100" max="100" step="1" defaultValue="0" disabled />
              </div>
            </div>
            <button type="button" id="segment-reset" className="btn-secondary btn-full" disabled>
              Reset
            </button>
            <div className="note" id="segment-empty">
              Select a segment to edit.
            </div>
          </div>
        </div>

        <div className="panel-section" data-section="images">
          <div className="section-title">
            <svg viewBox="0 0 24 24">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
            </svg>
            Image Library
          </div>
          <input id="image-upload" type="file" accept="image/*" multiple hidden />
          <div className="image-library-grid" id="image-library">
            <button type="button" id="image-upload-btn" className="upload-tile">
              <svg viewBox="0 0 24 24">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
              Add
            </button>
            {props.images.map((image) => (
              <button
                key={image.id}
                type="button"
                className={image.id === props.selectedImageId ? 'image-card selected' : 'image-card'}
                onClick={() => props.onSelectImage(image.id)}
              >
                <img src={`data:${image.mimeType};base64,${image.base64}`} alt={image.prompt} />
                <span className="image-label">{image.prompt}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="panel-section" data-section="ai">
          <div className="section-title">
            <svg viewBox="0 0 24 24">
              <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9z" />
            </svg>
            AI Image
          </div>
          <div className="ai-panel">
            <div className="input-group">
              <label>Gemini API Key (BYOK)</label>
              <input
                type="password"
                value={props.apiKey}
                onChange={(event) => props.onApiKeyChange(event.target.value)}
                placeholder="AIza..."
              />
            </div>
            <div className="input-group">
              <label>Model</label>
              <input value={props.model} onChange={(event) => props.onModelChange(event.target.value)} />
            </div>
            <div className="input-group">
              <textarea
                id="image-prompt"
                rows={2}
                placeholder="Describe the scene..."
                value={props.prompt}
                onChange={(event) => props.onPromptChange(event.target.value)}
              />
            </div>
            <div className="ai-actions">
              <button type="button" id="generate-image" className="btn-secondary" onClick={props.onGenerate}>
                {props.isGenerating ? 'Generating...' : 'Generate'}
              </button>
              <button type="button" id="edit-image" className="btn-ghost" disabled>
                Edit
              </button>
            </div>
            <div className="note" id="image-status">
              {props.imageStatus}
            </div>
          </div>
        </div>

        <form id="video-form">
          <div className="panel-section" data-section="settings">
            <div className="section-title">
              <svg viewBox="0 0 24 24">
                <path d="M10 16.5l6-4.5-6-4.5v9zm-6-10.5h2v12h-2v-12zm14 0h2v12h-2v-12z" />
              </svg>
              Video Settings
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Resolution</label>
                <select id="video-resolution" name="resolution" defaultValue="1080x1920">
                  <option value="1080x1920">1080x1920</option>
                  <option value="1920x1080">1920x1080</option>
                  <option value="1080x1080">1080x1080</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div className="input-group">
                <label>FPS</label>
                <select id="video-fps" name="fps" defaultValue="30">
                  <option value="30">30</option>
                  <option value="24">24</option>
                  <option value="60">60</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label>Timeline Fit</label>
              <select id="timeline-fit" name="timelineFit" defaultValue="extend_last">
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
                />
              </div>
            </div>
          </div>
        </form>

        <div className="output-section video-output" data-section="settings">
          <div className="output-header">
            <div className="output-led ready" id="video-output-led" />
            <span className="status" id="video-status">
              Ready
            </span>
          </div>
          <a id="video-download" className="download" href="#" hidden>
            <svg viewBox="0 0 24 24">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
            </svg>
            Download video
          </a>
        </div>
      </div>
    </aside>
  );
}

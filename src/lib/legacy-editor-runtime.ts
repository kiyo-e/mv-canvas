// @ts-nocheck

export function initLegacyEditorRuntime() {
  if (typeof window === 'undefined') {
    return;
  }
  if (window.__legacyEditorRuntimeApi) {
    return window.__legacyEditorRuntimeApi;
  }
  if (window.__legacyEditorRuntimeInitialized) {
    return window.__legacyEditorRuntimeApi;
  }
  if (!document.getElementById('editor-form')) {
    return;
  }

  window.__legacyEditorRuntimeInitialized = true;

const status = document.getElementById('status');
const preview = document.getElementById('preview');
const download = document.getElementById('download');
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
const volumeInput = document.getElementById('volume');
const zoomInput = document.getElementById('zoom');
const waveformLoading = document.getElementById('waveform-loading');
const waveformHint = document.getElementById('waveform-hint');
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
const imageUploadBtn = document.getElementById('image-upload-btn');
const imageLibraryGrid = document.getElementById('image-library');
const imagePrompt = document.getElementById('image-prompt');
const imageStatus = document.getElementById('image-status');
const geminiApiKeyInput = document.getElementById('gemini-api-key');
const geminiModelInput = document.getElementById('gemini-model');
const timelineTracks = document.getElementById('timeline-tracks');
const timelineSegments = document.getElementById('timeline-segments');
const timelineDuration = document.getElementById('timeline-duration');
const timelinePlayhead = document.getElementById('timeline-playhead');
const timelineWaveformCanvas = document.getElementById('timeline-waveform');
const videoResolution = document.getElementById('video-resolution');
const resolutionWidthInput = document.getElementById('resolution-width');
const resolutionHeightInput = document.getElementById('resolution-height');
const videoFps = document.getElementById('video-fps');
const timelineFit = document.getElementById('timeline-fit');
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
const setSidebarPanel = (panelName) => {
  // Show/hide panel sections based on data-section attribute
  const allSections = document.querySelectorAll('[data-section]');
  allSections.forEach(section => {
    const sectionType = section.dataset.section;
    section.style.display = (sectionType === panelName) ? '' : 'none';
  });
};

// Initialize with audio panel on load
setTimeout(() => setSidebarPanel('audio'), 0);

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
      const file = await cloneBlobToMemoryFile(blob, name, mimeType, Date.now());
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
        const file = await cloneBlobToMemoryFile(blob, name, mimeType, Date.now());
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
  const workerCode = `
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
  `;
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

const cloneBlobToMemoryFile = async (blob, name, mimeType, lastModified) => {
  const buffer = await blob.arrayBuffer();
  return new File([buffer], name, {
    type: mimeType || blob.type || 'application/octet-stream',
    lastModified: lastModified || Date.now()
  });
};

const ingestAudioFiles = async (fileList) => {
  const file = findAudioFile(fileList);
  if (!file) {
    return null;
  }
  const stableFile = await cloneBlobToMemoryFile(
    file,
    file.name,
    file.type || 'application/octet-stream',
    file.lastModified
  );
  loadAudioFile(stableFile);
  return stableFile;
};

const ingestImageFiles = async (fileList) => {
  const files = findImageFiles(fileList);
  if (!files.length) {
    return [];
  }
  const stableFiles = await Promise.all(
    files.map((file) =>
      cloneBlobToMemoryFile(file, file.name, file.type || 'image/png', file.lastModified)
    )
  );
  addImageFilesToLibrary(stableFiles);
  return stableFiles;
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
    card.dataset.imageId = image.id;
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

const setPlaybackVolume = (volume) => {
  volumeInput.value = String(volume);
  if (wavesurfer) {
    wavesurfer.setVolume(Number(volumeInput.value || 1));
  }
};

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

const setWaveformZoom = (zoom) => {
  zoomInput.value = String(zoom);
  applyZoom();
};

const handleWindowResize = () => {
  if (zoomInput.value === '0') {
    applyZoom();
  }
  updatePreviewAspectRatio();
  renderTimeline();
};

const handleGlobalKeyDown = (e) => {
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
};

const handleTrimInputChange = () => {
  updateRegionFromInputs();
};

const handleFadeInInputChange = () => {
  syncFadeRange(fadeInInput, fadeInRange);
};

const handleFadeOutInputChange = () => {
  syncFadeRange(fadeOutInput, fadeOutRange);
};

const handleFadeInRangeInput = () => {
  syncFadeInput(fadeInRange, fadeInInput);
};

const handleFadeOutRangeInput = () => {
  syncFadeInput(fadeOutRange, fadeOutInput);
};

const handleFadeChangeCommit = () => {
  queueProjectSave();
};

const handleVideoResolutionChange = () => {
  syncResolutionInputs();
  updatePreviewAspectRatio();
  updateVideoPreview();
  queueProjectSave();
};

const handleResolutionWidthInput = () => {
  updatePreviewAspectRatio();
  updateVideoPreview();
  queueProjectSave();
};

const handleResolutionHeightInput = () => {
  updatePreviewAspectRatio();
  updateVideoPreview();
  queueProjectSave();
};

const handleTimelineFitChange = () => {
  updateVideoPreview();
  queueProjectSave();
};

const handleVideoFpsChange = () => {
  queueProjectSave();
};

const handleSegmentFitChange = () => {
  if (!segmentFitInput) return;
  updateSelectedSegment({ fit: segmentFitInput.value });
};

const syncZoomInputs = (value) => {
  const numeric = Number(value);
  const formatted = Number.isFinite(numeric) ? numeric.toFixed(2) : '1.00';
  if (segmentZoomInput) segmentZoomInput.value = formatted;
  if (segmentZoomNumber) segmentZoomNumber.value = formatted;
};

const handleSegmentZoomInput = () => {
  if (!segmentZoomInput) return;
  const value = clamp(Number(segmentZoomInput.value || 1), 1, 3);
  syncZoomInputs(value);
  updateSelectedSegment({ scale: value });
};

const handleSegmentZoomNumberInput = () => {
  if (!segmentZoomNumber) return;
  const value = clamp(Number(segmentZoomNumber.value || 1), 1, 3);
  syncZoomInputs(value);
  updateSelectedSegment({ scale: value });
};

const handleSegmentPosXInput = () => {
  if (!segmentPosXInput) return;
  const value = clamp(Number(segmentPosXInput.value || 0), -100, 100) / 100;
  updateSelectedSegment({ offsetX: value });
};

const handleSegmentPosYInput = () => {
  if (!segmentPosYInput) return;
  const value = clamp(Number(segmentPosYInput.value || 0), -100, 100) / 100;
  updateSelectedSegment({ offsetY: value });
};

const handleSegmentReset = () => {
  updateSelectedSegment({ fit: 'cover', scale: 1, offsetX: 0, offsetY: 0 });
  syncZoomInputs(1);
};

const handlePreviewPointerDown = (event) => {
  if (!previewCanvas) return;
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
};

const handlePreviewPointerMove = (event) => {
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
};

const handlePreviewWheel = (event) => {
  const segment = getSelectedSegment();
  if (!segment) return;
  event.preventDefault();
  const delta = event.deltaY > 0 ? -0.05 : 0.05;
  const nextScale = clamp(Number(segment.scale || 1) + delta, 1, 3);
  syncZoomInputs(nextScale);
  updateSelectedSegment({ scale: nextScale });
};

syncResolutionInputs();
updatePreviewAspectRatio();
syncSegmentInspector();

const setDropTarget = (element, active) => {
  if (!element) return;
  element.classList.toggle('is-drop-target', active);
};

const clearTimelineDropTarget = () => {
  setDropTarget(timelineSegments, false);
};

const handleImageLibraryClick = (event) => {
  if (!imageLibraryGrid) return;
  const targetElement = event.target instanceof Element ? event.target : null;
  const card = targetElement ? targetElement.closest('.image-card') : null;
  if (!card || !imageLibraryGrid.contains(card)) {
    return;
  }
  const imageId = card.dataset.imageId;
  if (!imageId) {
    return;
  }
  selectedImageId = imageId;
  renderImageLibrary();
  queueProjectSave();
};

const handleImageLibraryDragStart = (event) => {
  const targetElement = event.target instanceof Element ? event.target : null;
  const card = targetElement ? targetElement.closest('.image-card') : null;
  if (!card || !event.dataTransfer) {
    return;
  }
  const imageId = card.dataset.imageId;
  if (!imageId) {
    return;
  }
  event.dataTransfer.effectAllowed = 'copy';
  event.dataTransfer.setData(IMAGE_DRAG_MIME, imageId);
  event.dataTransfer.setData('text/plain', imageId);
  card.classList.add('is-dragging');
};

const handleImageLibraryDragEnd = (event) => {
  const targetElement = event.target instanceof Element ? event.target : null;
  const card = targetElement ? targetElement.closest('.image-card') : null;
  if (!card) {
    return;
  }
  card.classList.remove('is-dragging');
};

const addTimelineSegment = () => {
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
};

const clearTimelineSegments = () => {
  segments = [];
  selectedSegmentId = null;
  renderTimeline();
  queueProjectSave();
};

const syncTimelineToTrim = () => {
  updateVideoDuration();
};

const getDraggedImageId = (event) => {
  if (!event.dataTransfer) return '';
  return event.dataTransfer.getData(IMAGE_DRAG_MIME) || event.dataTransfer.getData('text/plain') || '';
};

const handleTimelineDragOver = (event) => {
  const imageId = getDraggedImageId(event);
  if (!imageId) return;
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy';
  }
  setDropTarget(timelineSegments, true);
};

const handleTimelineDragLeave = (event) => {
  if (!timelineSegments) return;
  const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
  if (related && timelineSegments.contains(related)) return;
  setDropTarget(timelineSegments, false);
};

const handleTimelineDrop = (event) => {
  if (!timelineSegments) return;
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
};

const handleTimelinePointerDown = (event) => {
  if (!timelineSegments) return;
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
};

const handleTimelinePointerMove = (event) => {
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
};

const handleGlobalPointerMove = (event) => {
  handlePreviewPointerMove(event);
  handleTimelinePointerMove(event);
};

const handleGlobalPointerUp = () => {
  if (previewDrag) {
    previewDrag = null;
  }
  if (dragState) {
    dragState = null;
    queueProjectSave();
  }
};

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

exportWorker.onerror = (event) => {
  handleExportWorkerFailure('Export worker error: ' + (event.message || 'Unknown error'));
};

exportWorker.onmessageerror = () => {
  handleExportWorkerFailure('Export worker message error');
};

const requestGeminiImage = async (_path, payload) => {
  const apiKey = (geminiApiKeyInput && geminiApiKeyInput.value || '').trim();
  const model = (geminiModelInput && geminiModelInput.value || '').trim() || 'gemini-2.0-flash-preview-image-generation';
  if (!apiKey) {
    throw new Error('Gemini API key is required.');
  }

  const parts = [];
  if (payload && payload.imageBase64) {
    parts.push({
      inline_data: {
        mime_type: payload.mimeType || 'image/png',
        data: payload.imageBase64
      }
    });
  }
  parts.push({ text: payload && payload.prompt ? payload.prompt : '' });

  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(apiKey);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE']
      }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Gemini request failed');
  }

  const data = await response.json();
  const partsOut = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  for (const part of partsOut) {
    const inline = part.inlineData || part.inline_data;
    if (inline && inline.data) {
      return {
        imageBase64: inline.data,
        mimeType: inline.mimeType || inline.mime_type || 'image/png'
      };
    }
  }

  throw new Error('No image returned from Gemini');
};

const resolveVideoName = () => {
  return 'music-video.mp4';
};

const generateImage = async () => {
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
};

const editImage = async () => {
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
};

const renderVideo = async () => {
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

  const { start, duration } = getTrimRange();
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
};

const renderAudio = async () => {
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
};

const runtimeApi = {
  setSidebarPanel,
  ingestAudioFiles,
  ingestImageFiles,
  handleImageLibraryClick,
  handleImageLibraryDragStart,
  handleImageLibraryDragEnd,
  playTrimmed,
  stopPlayback,
  skipBack,
  skipForward,
  setPlaybackVolume,
  setWaveformZoom,
  handleWindowResize,
  handleGlobalKeyDown,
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
  handlePreviewPointerDown,
  handlePreviewWheel,
  clearTimelineDropTarget,
  handleTimelineDragOver,
  handleTimelineDragLeave,
  handleTimelineDrop,
  handleTimelinePointerDown,
  handleGlobalPointerMove,
  handleGlobalPointerUp,
  resetRegion,
  addTimelineSegment,
  clearTimelineSegments,
  syncTimelineToTrim,
  generateImage,
  editImage,
  renderAudio,
  renderVideo
};

window.__legacyEditorRuntimeApi = runtimeApi;

return runtimeApi;
}

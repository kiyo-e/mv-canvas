import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { initLegacyEditorRuntime } from './legacy-editor-runtime';

export type EditorRuntimeFileList = FileList | File[] | null | undefined;

interface LegacyEditorRuntimeApi {
  ingestAudioFiles(fileList: EditorRuntimeFileList): Promise<File | null>;
  ingestImageFiles(fileList: EditorRuntimeFileList): Promise<File[]>;
  playTrimmed(): void;
  stopPlayback(): void;
  skipBack(): void;
  skipForward(): void;
  setPlaybackVolume(volume: number): void;
  setWaveformZoom(zoom: number): void;
  resetRegion(): void;
  addTimelineSegment(): void;
  clearTimelineSegments(): void;
  syncTimelineToTrim(): void;
  generateImage(): Promise<void>;
  editImage(): Promise<void>;
  renderAudio(): Promise<void>;
  renderVideo(): Promise<void>;
}

interface EditorRuntimeContextValue {
  ingestAudioFiles(fileList: EditorRuntimeFileList): Promise<File | null>;
  ingestImageFiles(fileList: EditorRuntimeFileList): Promise<File[]>;
  playTrimmed(): void;
  stopPlayback(): void;
  skipBack(): void;
  skipForward(): void;
  setPlaybackVolume(volume: number): void;
  setWaveformZoom(zoom: number): void;
  resetRegion(): void;
  addTimelineSegment(): void;
  clearTimelineSegments(): void;
  syncTimelineToTrim(): void;
  generateImage(): Promise<void>;
  editImage(): Promise<void>;
  renderAudio(): Promise<void>;
  renderVideo(): Promise<void>;
  hasDraggedFiles(event: { dataTransfer?: DataTransfer | null }): boolean;
}

const defaultRuntimeContext: EditorRuntimeContextValue = {
  async ingestAudioFiles() {
    return null;
  },
  async ingestImageFiles() {
    return [];
  },
  playTrimmed() {},
  stopPlayback() {},
  skipBack() {},
  skipForward() {},
  setPlaybackVolume() {},
  setWaveformZoom() {},
  resetRegion() {},
  addTimelineSegment() {},
  clearTimelineSegments() {},
  syncTimelineToTrim() {},
  async generateImage() {},
  async editImage() {},
  async renderAudio() {},
  async renderVideo() {},
  hasDraggedFiles(event) {
    const transfer = event.dataTransfer;
    return Boolean(transfer && Array.from(transfer.types || []).includes('Files'));
  }
};

const EditorRuntimeContext = createContext<EditorRuntimeContextValue>(defaultRuntimeContext);

// Design doc: docs/PRODUCT_CONCEPT.md
// Related modules: EditorShell, CanvasArea, RightPanel, initLegacyEditorRuntime().
export function EditorRuntimeProvider({ children }: { children: ReactNode }) {
  const runtimeRef = useRef<LegacyEditorRuntimeApi | null>(null);

  useEffect(() => {
    runtimeRef.current = (initLegacyEditorRuntime() || null) as LegacyEditorRuntimeApi | null;
  }, []);

  const hasDraggedFiles = useCallback((event: { dataTransfer?: DataTransfer | null }) => {
    const transfer = event.dataTransfer;
    return Boolean(transfer && Array.from(transfer.types || []).includes('Files'));
  }, []);

  useEffect(() => {
    const handleWindowDragOver = (event: DragEvent) => {
      if (!hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
    };

    const handleWindowDrop = (event: DragEvent) => {
      if (!hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
    };

    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, [hasDraggedFiles]);

  const ingestAudioFiles = useCallback((fileList: EditorRuntimeFileList) => {
    if (!runtimeRef.current) {
      return Promise.resolve(null);
    }
    return runtimeRef.current.ingestAudioFiles(fileList);
  }, []);

  const ingestImageFiles = useCallback((fileList: EditorRuntimeFileList) => {
    if (!runtimeRef.current) {
      return Promise.resolve([]);
    }
    return runtimeRef.current.ingestImageFiles(fileList);
  }, []);

  const playTrimmed = useCallback(() => {
    runtimeRef.current?.playTrimmed();
  }, []);

  const stopPlayback = useCallback(() => {
    runtimeRef.current?.stopPlayback();
  }, []);

  const skipBack = useCallback(() => {
    runtimeRef.current?.skipBack();
  }, []);

  const skipForward = useCallback(() => {
    runtimeRef.current?.skipForward();
  }, []);

  const setPlaybackVolume = useCallback((volume: number) => {
    runtimeRef.current?.setPlaybackVolume(volume);
  }, []);

  const setWaveformZoom = useCallback((zoom: number) => {
    runtimeRef.current?.setWaveformZoom(zoom);
  }, []);

  const resetRegion = useCallback(() => {
    runtimeRef.current?.resetRegion();
  }, []);

  const addTimelineSegment = useCallback(() => {
    runtimeRef.current?.addTimelineSegment();
  }, []);

  const clearTimelineSegments = useCallback(() => {
    runtimeRef.current?.clearTimelineSegments();
  }, []);

  const syncTimelineToTrim = useCallback(() => {
    runtimeRef.current?.syncTimelineToTrim();
  }, []);

  const generateImage = useCallback(() => {
    if (!runtimeRef.current) {
      return Promise.resolve();
    }
    return runtimeRef.current.generateImage();
  }, []);

  const editImage = useCallback(() => {
    if (!runtimeRef.current) {
      return Promise.resolve();
    }
    return runtimeRef.current.editImage();
  }, []);

  const renderAudio = useCallback(() => {
    if (!runtimeRef.current) {
      return Promise.resolve();
    }
    return runtimeRef.current.renderAudio();
  }, []);

  const renderVideo = useCallback(() => {
    if (!runtimeRef.current) {
      return Promise.resolve();
    }
    return runtimeRef.current.renderVideo();
  }, []);

  const value = useMemo(
    () => ({
      ingestAudioFiles,
      ingestImageFiles,
      playTrimmed,
      stopPlayback,
      skipBack,
      skipForward,
      setPlaybackVolume,
      setWaveformZoom,
      resetRegion,
      addTimelineSegment,
      clearTimelineSegments,
      syncTimelineToTrim,
      generateImage,
      editImage,
      renderAudio,
      renderVideo,
      hasDraggedFiles
    }),
    [
      hasDraggedFiles,
      ingestAudioFiles,
      ingestImageFiles,
      playTrimmed,
      stopPlayback,
      skipBack,
      skipForward,
      setPlaybackVolume,
      setWaveformZoom,
      resetRegion,
      addTimelineSegment,
      clearTimelineSegments,
      syncTimelineToTrim,
      generateImage,
      editImage,
      renderAudio,
      renderVideo
    ]
  );

  return <EditorRuntimeContext.Provider value={value}>{children}</EditorRuntimeContext.Provider>;
}

export function useEditorRuntime() {
  return useContext(EditorRuntimeContext);
}

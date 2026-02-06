import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { initLegacyEditorRuntime } from './legacy-editor-runtime';

export type EditorRuntimeFileList = FileList | File[] | null | undefined;

interface LegacyEditorRuntimeApi {
  setSidebarPanel(panel: string): void;
  ingestAudioFiles(fileList: EditorRuntimeFileList): Promise<File | null>;
  ingestImageFiles(fileList: EditorRuntimeFileList): Promise<File[]>;
  handleImageLibraryClick(event: MouseEvent): void;
  handleImageLibraryDragStart(event: DragEvent): void;
  handleImageLibraryDragEnd(event: DragEvent): void;
  playTrimmed(): void;
  stopPlayback(): void;
  skipBack(): void;
  skipForward(): void;
  setPlaybackVolume(volume: number): void;
  setWaveformZoom(zoom: number): void;
  handleWindowResize(): void;
  handleGlobalKeyDown(event: KeyboardEvent): void;
  handleTrimInputChange(): void;
  handleFadeInInputChange(): void;
  handleFadeOutInputChange(): void;
  handleFadeInRangeInput(): void;
  handleFadeOutRangeInput(): void;
  handleFadeChangeCommit(): void;
  handleVideoResolutionChange(): void;
  handleResolutionWidthInput(): void;
  handleResolutionHeightInput(): void;
  handleTimelineFitChange(): void;
  handleVideoFpsChange(): void;
  handleSegmentFitChange(): void;
  handleSegmentZoomInput(): void;
  handleSegmentZoomNumberInput(): void;
  handleSegmentPosXInput(): void;
  handleSegmentPosYInput(): void;
  handleSegmentReset(): void;
  handlePreviewPointerDown(event: PointerEvent): void;
  handlePreviewWheel(event: WheelEvent): void;
  clearTimelineDropTarget(): void;
  handleTimelineDragOver(event: DragEvent): void;
  handleTimelineDragLeave(event: DragEvent): void;
  handleTimelineDrop(event: DragEvent): void;
  handleTimelinePointerDown(event: PointerEvent): void;
  handleGlobalPointerMove(event: PointerEvent): void;
  handleGlobalPointerUp(): void;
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
  setSidebarPanel(panel: string): void;
  ingestAudioFiles(fileList: EditorRuntimeFileList): Promise<File | null>;
  ingestImageFiles(fileList: EditorRuntimeFileList): Promise<File[]>;
  handleImageLibraryClick(event: unknown): void;
  handleImageLibraryDragStart(event: unknown): void;
  handleImageLibraryDragEnd(event: unknown): void;
  playTrimmed(): void;
  stopPlayback(): void;
  skipBack(): void;
  skipForward(): void;
  setPlaybackVolume(volume: number): void;
  setWaveformZoom(zoom: number): void;
  handleTrimInputChange(): void;
  handleFadeInInputChange(): void;
  handleFadeOutInputChange(): void;
  handleFadeInRangeInput(): void;
  handleFadeOutRangeInput(): void;
  handleFadeChangeCommit(): void;
  handleVideoResolutionChange(): void;
  handleResolutionWidthInput(): void;
  handleResolutionHeightInput(): void;
  handleTimelineFitChange(): void;
  handleVideoFpsChange(): void;
  handleSegmentFitChange(): void;
  handleSegmentZoomInput(): void;
  handleSegmentZoomNumberInput(): void;
  handleSegmentPosXInput(): void;
  handleSegmentPosYInput(): void;
  handleSegmentReset(): void;
  handlePreviewPointerDown(event: unknown): void;
  handlePreviewWheel(event: unknown): void;
  handleTimelineDragOver(event: unknown): void;
  handleTimelineDragLeave(event: unknown): void;
  handleTimelineDrop(event: unknown): void;
  handleTimelinePointerDown(event: unknown): void;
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
  setSidebarPanel() {},
  async ingestAudioFiles() {
    return null;
  },
  async ingestImageFiles() {
    return [];
  },
  handleImageLibraryClick() {},
  handleImageLibraryDragStart() {},
  handleImageLibraryDragEnd() {},
  playTrimmed() {},
  stopPlayback() {},
  skipBack() {},
  skipForward() {},
  setPlaybackVolume() {},
  setWaveformZoom() {},
  handleTrimInputChange() {},
  handleFadeInInputChange() {},
  handleFadeOutInputChange() {},
  handleFadeInRangeInput() {},
  handleFadeOutRangeInput() {},
  handleFadeChangeCommit() {},
  handleVideoResolutionChange() {},
  handleResolutionWidthInput() {},
  handleResolutionHeightInput() {},
  handleTimelineFitChange() {},
  handleVideoFpsChange() {},
  handleSegmentFitChange() {},
  handleSegmentZoomInput() {},
  handleSegmentZoomNumberInput() {},
  handleSegmentPosXInput() {},
  handleSegmentPosYInput() {},
  handleSegmentReset() {},
  handlePreviewPointerDown() {},
  handlePreviewWheel() {},
  handleTimelineDragOver() {},
  handleTimelineDragLeave() {},
  handleTimelineDrop() {},
  handleTimelinePointerDown() {},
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

  useEffect(() => {
    const handleResize = () => {
      runtimeRef.current?.handleWindowResize();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      runtimeRef.current?.handleGlobalKeyDown(event);
    };

    const handlePointerMove = (event: PointerEvent) => {
      runtimeRef.current?.handleGlobalPointerMove(event);
    };

    const handlePointerUp = () => {
      runtimeRef.current?.handleGlobalPointerUp();
    };

    const clearTimelineDropTarget = () => {
      runtimeRef.current?.clearTimelineDropTarget();
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('dragend', clearTimelineDropTarget);
    window.addEventListener('drop', clearTimelineDropTarget);

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('dragend', clearTimelineDropTarget);
      window.removeEventListener('drop', clearTimelineDropTarget);
    };
  }, []);

  const setSidebarPanel = useCallback((panel: string) => {
    runtimeRef.current?.setSidebarPanel(panel);
  }, []);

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

  const handleImageLibraryClick = useCallback((event: unknown) => {
    runtimeRef.current?.handleImageLibraryClick(event as MouseEvent);
  }, []);

  const handleImageLibraryDragStart = useCallback((event: unknown) => {
    runtimeRef.current?.handleImageLibraryDragStart(event as DragEvent);
  }, []);

  const handleImageLibraryDragEnd = useCallback((event: unknown) => {
    runtimeRef.current?.handleImageLibraryDragEnd(event as DragEvent);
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

  const handleTrimInputChange = useCallback(() => {
    runtimeRef.current?.handleTrimInputChange();
  }, []);

  const handleFadeInInputChange = useCallback(() => {
    runtimeRef.current?.handleFadeInInputChange();
  }, []);

  const handleFadeOutInputChange = useCallback(() => {
    runtimeRef.current?.handleFadeOutInputChange();
  }, []);

  const handleFadeInRangeInput = useCallback(() => {
    runtimeRef.current?.handleFadeInRangeInput();
  }, []);

  const handleFadeOutRangeInput = useCallback(() => {
    runtimeRef.current?.handleFadeOutRangeInput();
  }, []);

  const handleFadeChangeCommit = useCallback(() => {
    runtimeRef.current?.handleFadeChangeCommit();
  }, []);

  const handleVideoResolutionChange = useCallback(() => {
    runtimeRef.current?.handleVideoResolutionChange();
  }, []);

  const handleResolutionWidthInput = useCallback(() => {
    runtimeRef.current?.handleResolutionWidthInput();
  }, []);

  const handleResolutionHeightInput = useCallback(() => {
    runtimeRef.current?.handleResolutionHeightInput();
  }, []);

  const handleTimelineFitChange = useCallback(() => {
    runtimeRef.current?.handleTimelineFitChange();
  }, []);

  const handleVideoFpsChange = useCallback(() => {
    runtimeRef.current?.handleVideoFpsChange();
  }, []);

  const handleSegmentFitChange = useCallback(() => {
    runtimeRef.current?.handleSegmentFitChange();
  }, []);

  const handleSegmentZoomInput = useCallback(() => {
    runtimeRef.current?.handleSegmentZoomInput();
  }, []);

  const handleSegmentZoomNumberInput = useCallback(() => {
    runtimeRef.current?.handleSegmentZoomNumberInput();
  }, []);

  const handleSegmentPosXInput = useCallback(() => {
    runtimeRef.current?.handleSegmentPosXInput();
  }, []);

  const handleSegmentPosYInput = useCallback(() => {
    runtimeRef.current?.handleSegmentPosYInput();
  }, []);

  const handleSegmentReset = useCallback(() => {
    runtimeRef.current?.handleSegmentReset();
  }, []);

  const handlePreviewPointerDown = useCallback((event: unknown) => {
    runtimeRef.current?.handlePreviewPointerDown(event as PointerEvent);
  }, []);

  const handlePreviewWheel = useCallback((event: unknown) => {
    runtimeRef.current?.handlePreviewWheel(event as WheelEvent);
  }, []);

  const handleTimelineDragOver = useCallback((event: unknown) => {
    runtimeRef.current?.handleTimelineDragOver(event as DragEvent);
  }, []);

  const handleTimelineDragLeave = useCallback((event: unknown) => {
    runtimeRef.current?.handleTimelineDragLeave(event as DragEvent);
  }, []);

  const handleTimelineDrop = useCallback((event: unknown) => {
    runtimeRef.current?.handleTimelineDrop(event as DragEvent);
  }, []);

  const handleTimelinePointerDown = useCallback((event: unknown) => {
    runtimeRef.current?.handleTimelinePointerDown(event as PointerEvent);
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
      handleTimelineDragOver,
      handleTimelineDragLeave,
      handleTimelineDrop,
      handleTimelinePointerDown,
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
      setSidebarPanel,
      hasDraggedFiles,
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
      handleTimelineDragOver,
      handleTimelineDragLeave,
      handleTimelineDrop,
      handleTimelinePointerDown,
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

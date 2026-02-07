export type SidebarPanel = 'audio' | 'images' | 'ai' | 'settings';

export interface TrimRange {
  start: number;
  end: number;
  duration: number;
}

export interface TimelineSegment {
  id: string;
  start: number;
  end: number;
  imageId: string;
  fit: 'cover' | 'contain';
  scale: number;
  offsetX: number;
  offsetY: number;
}

export interface ImageAsset {
  id: string;
  name: string;
  mimeType: string;
  src: string;
  file?: File;
}

export interface VideoSettings {
  resolution: string;
  fps: string;
  timelineFit: 'extend_last' | 'fill_black' | 'error';
}

export interface ExportState {
  status: 'idle' | 'processing' | 'ready' | 'error';
  message: string;
  progress: number;
}

export interface EditorState {
  sidebarPanel: SidebarPanel;
  trim: TrimRange;
  segments: TimelineSegment[];
  images: ImageAsset[];
  selectedImageId: string | null;
  selectedSegmentId: string | null;
  video: VideoSettings;
  audioExport: ExportState;
  videoExport: ExportState;
}

import { DEFAULT_SEGMENT_DURATION, MIN_SEGMENT_DURATION } from '../constants';
import type { TimelineSegment } from '../types';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function normalizeSegments(segments: TimelineSegment[], duration: number): TimelineSegment[] {
  if (!duration) {
    return [];
  }
  return segments
    .map((segment) => {
      const start = clamp(segment.start, 0, duration);
      const end = clamp(segment.end, start + MIN_SEGMENT_DURATION, duration);
      const fit: TimelineSegment['fit'] = segment.fit === 'contain' ? 'contain' : 'cover';
      const scale = clamp(Number(segment.scale || 1), 1, 3);
      const offsetX = clamp(Number(segment.offsetX || 0), -1, 1);
      const offsetY = clamp(Number(segment.offsetY || 0), -1, 1);
      return { ...segment, start, end, fit, scale, offsetX, offsetY };
    })
    .filter((segment) => segment.end - segment.start >= MIN_SEGMENT_DURATION)
    .sort((a, b) => a.start - b.start);
}

export function addTimelineSegmentAt(
  segments: TimelineSegment[],
  duration: number,
  imageId: string,
  preferredStart: number
): { segments: TimelineSegment[]; created: TimelineSegment | null; error?: string } {
  if (!duration) {
    return { segments, created: null, error: 'Load audio and set a trim range first.' };
  }
  const normalized = normalizeSegments(segments, duration);
  const sorted = [...normalized].sort((a, b) => a.start - b.start);
  let index = sorted.findIndex((segment) => segment.start > preferredStart);
  if (index < 0) {
    index = sorted.length;
  }
  const prev = index > 0 ? sorted[index - 1] : null;
  const next = index < sorted.length ? sorted[index] : null;
  const minStart = prev ? prev.end : 0;
  const maxEnd = next ? next.start : duration;
  if (maxEnd - minStart < MIN_SEGMENT_DURATION) {
    return { segments: normalized, created: null, error: 'No space at this drop position.' };
  }
  const maxStart = Math.max(minStart, maxEnd - MIN_SEGMENT_DURATION);
  const start = clamp(preferredStart, minStart, maxStart);
  const length = Math.min(DEFAULT_SEGMENT_DURATION, Math.max(MIN_SEGMENT_DURATION, maxEnd - start));
  const created: TimelineSegment = {
    id: `seg_${Date.now()}`,
    start,
    end: start + length,
    imageId,
    fit: 'cover',
    scale: 1,
    offsetX: 0,
    offsetY: 0
  };
  return { segments: [...normalized, created], created };
}

export function buildRenderSegments(
  segmentsInput: TimelineSegment[],
  duration: number,
  fit: 'extend_last' | 'fill_black' | 'error'
): { segments: Array<Record<string, unknown>>; error?: string } {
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

  const rendered: Array<Record<string, unknown>> = [];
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
        if (rendered.length > 0) {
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

  return { segments: rendered.filter((segment) => Number(segment.end) > Number(segment.start)) };
}

export function applySegmentDrag(
  mode: 'move' | 'start' | 'end',
  deltaSeconds: number,
  segment: TimelineSegment,
  previous: TimelineSegment | null,
  next: TimelineSegment | null,
  duration: number
): TimelineSegment {
  const minStart = previous ? previous.end : 0;
  const maxEnd = next ? next.start : duration;
  let newStart = segment.start;
  let newEnd = segment.end;

  if (mode === 'move') {
    const length = segment.end - segment.start;
    newStart = clamp(segment.start + deltaSeconds, minStart, maxEnd - length);
    newEnd = newStart + length;
  } else if (mode === 'start') {
    newStart = clamp(segment.start + deltaSeconds, minStart, newEnd - MIN_SEGMENT_DURATION);
  } else {
    newEnd = clamp(segment.end + deltaSeconds, newStart + MIN_SEGMENT_DURATION, maxEnd);
  }

  return {
    ...segment,
    start: newStart,
    end: newEnd
  };
}

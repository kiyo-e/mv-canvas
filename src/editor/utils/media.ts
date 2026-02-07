export function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds || 0);
  const minutes = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${minutes}:${secs < 10 ? `0${secs}` : secs}`;
}

export function formatTimePrecise(seconds: number): string {
  const safe = Math.max(0, seconds || 0);
  const minutes = Math.floor(safe / 60);
  const secs = safe % 60;
  const fixed = secs.toFixed(2);
  return `${minutes}:${secs < 10 ? `0${fixed}` : fixed}`;
}

export async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToFile(base64: string, mimeType: string, name: string): File {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return new File([blob], name, { type: mimeType });
}

export async function cloneBlobToMemoryFile(
  blob: Blob,
  name: string,
  mimeType?: string,
  lastModified?: number
): Promise<File> {
  const buffer = await blob.arrayBuffer();
  return new File([buffer], name, {
    type: mimeType || blob.type || 'application/octet-stream',
    lastModified: lastModified || Date.now()
  });
}

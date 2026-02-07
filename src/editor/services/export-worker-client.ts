export interface BufferPayload {
  buffer: ArrayBuffer;
  offset?: number;
  length?: number;
}

interface ExportJob {
  resolve: (value: BufferPayload) => void;
  reject: (reason?: unknown) => void;
  onProgress?: (value: number) => void;
}

export interface ExportWorkerClient {
  worker: Worker;
  call: (action: string, payload: unknown, transfer: Transferable[], onProgress?: (value: number) => void) => Promise<BufferPayload>;
}

export function createExportWorkerClient(workerCode: string): ExportWorkerClient {
  const blob = new Blob([workerCode], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url, { type: 'module' });
  URL.revokeObjectURL(url);

  const jobs = new Map<number, ExportJob>();
  let jobId = 0;

  worker.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
    const message = event.data || {};
    const id = Number(message.id || 0);
    const entry = jobs.get(id);
    if (!entry) {
      return;
    }
    if (message.type === 'progress' && entry.onProgress) {
      entry.onProgress(Number(message.value || 0));
      return;
    }
    if (message.type === 'result') {
      jobs.delete(id);
      entry.resolve(message.payload as BufferPayload);
      return;
    }
    if (message.type === 'error') {
      jobs.delete(id);
      entry.reject(new Error(String(message.message || 'Export failed')));
    }
  };

  const call = (
    action: string,
    payload: unknown,
    transfer: Transferable[],
    onProgress?: (value: number) => void
  ): Promise<BufferPayload> => {
    jobId += 1;
    const id = jobId;
    return new Promise<BufferPayload>((resolve, reject) => {
      jobs.set(id, { resolve, reject, onProgress });
      worker.postMessage({ id, action, payload }, transfer);
    });
  };

  return {
    worker,
    call
  };
}

export function buildExportBlob(payload: BufferPayload, mimeType: string): Blob {
  const buffer = payload.buffer;
  const offset = payload.offset || 0;
  const length = payload.length || (buffer ? buffer.byteLength : 0);
  const view = new Uint8Array(buffer, offset, length);
  return new Blob([view], { type: mimeType });
}

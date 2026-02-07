let opfsRoot: FileSystemDirectoryHandle | null = null;

export function isOpfsAvailable(): boolean {
  return Boolean(navigator.storage && navigator.storage.getDirectory);
}

export async function getOpfsRoot(): Promise<FileSystemDirectoryHandle | null> {
  if (!isOpfsAvailable()) {
    return null;
  }
  if (!opfsRoot) {
    opfsRoot = await navigator.storage.getDirectory();
  }
  return opfsRoot;
}

export async function getOpfsDirectory(dirName: string): Promise<FileSystemDirectoryHandle | null> {
  const root = await getOpfsRoot();
  if (!root) {
    return null;
  }
  return root.getDirectoryHandle(dirName, { create: true });
}

export async function writeOpfsBlob(dirName: string, fileName: string, blob: Blob): Promise<void> {
  const directory = await getOpfsDirectory(dirName);
  if (!directory) {
    return;
  }
  const handle = await directory.getFileHandle(fileName, { create: true });
  const writable = await handle.createWritable();
  await writable.write(blob);
  await writable.close();
}

export async function readOpfsBlob(dirName: string, fileName: string): Promise<File | null> {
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
}

export async function writeOpfsText(dirName: string, fileName: string, text: string): Promise<void> {
  const directory = await getOpfsDirectory(dirName);
  if (!directory) {
    return;
  }
  const handle = await directory.getFileHandle(fileName, { create: true });
  const writable = await handle.createWritable();
  await writable.write(text);
  await writable.close();
}

export async function readOpfsText(dirName: string, fileName: string): Promise<string> {
  const blob = await readOpfsBlob(dirName, fileName);
  if (!blob) {
    return '';
  }
  return blob.text();
}

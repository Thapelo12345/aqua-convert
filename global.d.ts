// global.d.ts
declare module "*.css";

interface Window {
  showDirectoryPicker?: () => Promise<FileSystemDirectoryHandle>;
}

interface FileSystemDirectoryHandle {
  getFileHandle(name: string, options?: unknown): Promise<FileSystemFileHandle>;
  getDirectoryHandle(name: string, options?: unknown): Promise<FileSystemDirectoryHandle>;
}
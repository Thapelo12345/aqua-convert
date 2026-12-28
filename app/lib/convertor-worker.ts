/*
"use client"
/// <reference lib="webworker" />

import { FFmpeg } from "@ffmpeg/ffmpeg";
import type { FFFSType } from "@ffmpeg/ffmpeg";
import { MAX_VIDEO_OUTPUT_BYTES } from "./videoLimits";

declare const self: DedicatedWorkerGlobalScope;

interface ConvertMessage {
  type: "convert";
  inputFile: File;
  codecArgs: string[] | undefined;
  outputFileName: string;
  targetFormat: string;
}

type WorkerMessage = ConvertMessage | { type: "cancel" };

// Keep a single FFmpeg instance loaded across multiple conversions
let ffmpeg: FFmpeg | null = null;
let cancelRequested = false;

self.onmessage = async ({ data }: MessageEvent<WorkerMessage>) => {
  if (data.type === "cancel") {
    cancelRequested = true;
    if (ffmpeg) {
      ffmpeg.terminate();
      ffmpeg = null;
    }
    return;
  }

  const { inputFile, codecArgs, outputFileName, targetFormat } = data;
  let syncHandle: FileSystemSyncAccessHandle | null = null;
  let root: FileSystemDirectoryHandle | null = null;
  const inputMountPoint = `/input-${crypto.randomUUID()}`;
  
  let inputDirectoryCreated = false;
  let inputMounted = false;
  let outputMayExist = false;
  let failureMessage: string | null = null;
  let writeOffset = 0;
  const recordFailure = (error: unknown) => {
    if (cancelRequested) return;
    const message = error instanceof Error ? error.message : String(error);
    failureMessage =
      failureMessage === null ? message : `${failureMessage}; ${message}`;
  };
  const throwIfCancelled = () => {
    if (cancelRequested) {
      throw new DOMException("Video conversion was cancelled.", "AbortError");
    }
  };

  const virtualInputName = `${inputMountPoint}/${inputFile.name}`;
  const virtualOutputName = `output.${targetFormat}`;

  try {
    throwIfCancelled();
    if (!codecArgs || codecArgs.length === 0) throw new Error(`Unsupported target format: ${targetFormat}`);

    if (!ffmpeg) {
      const instance = new FFmpeg();
      ffmpeg = instance;
      await instance.load({
        coreURL: "/ffmpeg/ffmpeg-core.js",
        wasmURL: "/ffmpeg/ffmpeg-core.wasm",
      });
      throwIfCancelled();
      instance.on("progress", ({ progress }) => {
        self.postMessage({ status: "progress", progress });
      });
    }

    // 1. Mount the input without copying it into WASM MEMFS.
    await ffmpeg.createDir(inputMountPoint);
    throwIfCancelled();
    inputDirectoryCreated = true;
    await ffmpeg.mount("WORKERFS" as FFFSType, { files: [inputFile] }, inputMountPoint);
    throwIfCancelled();
    inputMounted = true;

    // 2. Open OPFS file handle for writing
    root = await navigator.storage.getDirectory();
    throwIfCancelled();
    const opfsFileHandle = await root.getFileHandle(outputFileName, { create: true });
    throwIfCancelled();
    syncHandle = await opfsFileHandle.createSyncAccessHandle();
    throwIfCancelled();

    // Truncate in case a file with the same name already existed in OPFS
    syncHandle.truncate(0);

    // 3. Run conversion using the dynamic format preset and bounded resources.
    outputMayExist = true;
    await ffmpeg.exec([
      "-threads",
      "1",
      "-i",
      virtualInputName,
      ...codecArgs,
      "-threads",
      "1",
      "-fs",
      String(MAX_VIDEO_OUTPUT_BYTES),
      virtualOutputName,
    ]);
    throwIfCancelled();

    // 4. Stream output from MEMFS into OPFS in 4MB slices
    const outputData = (await ffmpeg.readFile(virtualOutputName)) as Uint8Array;
    throwIfCancelled();
    if (outputData.byteLength >= MAX_VIDEO_OUTPUT_BYTES) {
      throw new Error("Converted video reached the 256 MiB output limit.");
    }

    const CHUNK_SIZE = 4 * 1024 * 1024;

    for (let offset = 0; offset < outputData.byteLength; offset += CHUNK_SIZE) {
      throwIfCancelled();
      const slice = outputData.subarray(offset, offset + CHUNK_SIZE);
      syncHandle.write(slice, { at: writeOffset });
      writeOffset += slice.byteLength;
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }

    throwIfCancelled();
    syncHandle.flush();
    syncHandle.close();
    syncHandle = null;
  } catch (error) {

    if (!cancelRequested) console.log("Worker Error:\n", error);
    recordFailure(error);
  } finally {
    if (syncHandle) {
      try {
        syncHandle.close();
      } catch (error) {
        recordFailure(error);
      }
      syncHandle = null;
    }

    if (ffmpeg && !cancelRequested && inputMounted) {
      try {
        await ffmpeg.unmount(inputMountPoint);
      } catch (error) {
        recordFailure(error);
      }
    }
    if (ffmpeg && !cancelRequested && inputDirectoryCreated) {
      try {
        await ffmpeg.deleteDir(inputMountPoint);
      } catch (error) {
        recordFailure(error);
      }
    }
    if (ffmpeg && !cancelRequested && outputMayExist) {
      try {
        await ffmpeg.deleteFile(virtualOutputName);
      } catch (error) {
        recordFailure(error);
      }
    }

    if ((failureMessage !== null || cancelRequested) && root) {
      try {
        await root.removeEntry(outputFileName);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "NotFoundError")) {
          recordFailure(error);
        }
      }
    }
  }

  if (cancelRequested) {
    self.postMessage({ status: "cancelled" });
    return;
  }

  if (failureMessage !== null) {
    self.postMessage({
      status: "error",
      error: failureMessage,
    });
  } else {
    self.postMessage({
      status: "done",
      outputFileName,
      bytesWritten: writeOffset,
    });
  }
};
*/
"use client"
/// <reference lib="webworker" />

import { FFmpeg } from "@ffmpeg/ffmpeg";
import type { FFFSType } from "@ffmpeg/ffmpeg";
import { MAX_VIDEO_OUTPUT_BYTES } from "./videoLimits";

declare const self: DedicatedWorkerGlobalScope;

interface ConvertMessage {
  type: "convert";
  inputFile: File;
  codecArgs: string[] | undefined;
  outputFileName: string;
  targetFormat: string;
}

type WorkerMessage = ConvertMessage | { type: "cancel" };

// Keep a single FFmpeg instance loaded across multiple conversions
let ffmpeg: FFmpeg | null = null;
let cancelRequested = false;

// Load FFmpeg from /public so the bundler never rewrites its dynamic import()
async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpeg) return ffmpeg;

  const instance = new FFmpeg();
  ffmpeg = instance; // assigned early so "cancel" can terminate it while loading
  const base = `${self.location.origin}/ffmpeg`;

  try {
    await instance.load({
      classWorkerURL: `${base}/ffmpeg/worker.js`,
      coreURL: `${base}/core/ffmpeg-core.js`,
      wasmURL: `${base}/core/ffmpeg-core.wasm`,
    });
  } catch (error) {
    instance.terminate();
    ffmpeg = null; // don't reuse a broken instance
    throw error;
  }

  instance.on("progress", ({ progress }) => {
    self.postMessage({ status: "progress", progress });
  });

  return instance;
}

self.onmessage = async ({ data }: MessageEvent<WorkerMessage>) => {
  if (data.type === "cancel") {
    cancelRequested = true;
    if (ffmpeg) {
      ffmpeg.terminate();
      ffmpeg = null;
    }
    return;
  }

  // Clear any earlier cancellation before starting a new conversion
  cancelRequested = false;

  const { inputFile, codecArgs, outputFileName, targetFormat } = data;
  let syncHandle: FileSystemSyncAccessHandle | null = null;
  let root: FileSystemDirectoryHandle | null = null;
  const inputMountPoint = `/input-${crypto.randomUUID()}`;

  let inputDirectoryCreated = false;
  let inputMounted = false;
  let outputMayExist = false;
  let failureMessage: string | null = null;
  let writeOffset = 0;

  const recordFailure = (error: unknown) => {
    if (cancelRequested) return;
    const message = error instanceof Error ? error.message : String(error);
    failureMessage =
      failureMessage === null ? message : `${failureMessage}; ${message}`;
  };
  const throwIfCancelled = () => {
    if (cancelRequested) {
      throw new DOMException("Video conversion was cancelled.", "AbortError");
    }
  };

  const virtualInputName = `${inputMountPoint}/${inputFile.name}`;
  const virtualOutputName = `output.${targetFormat}`;

  try {
    throwIfCancelled();
    if (!codecArgs || codecArgs.length === 0) {
      throw new Error(`Unsupported target format: ${targetFormat}`);
    }

    const instance = await getFFmpeg();
    throwIfCancelled();

    // 1. Mount the input without copying it into WASM MEMFS.
    await instance.createDir(inputMountPoint);
    throwIfCancelled();
    inputDirectoryCreated = true;
    await instance.mount("WORKERFS" as FFFSType, { files: [inputFile] }, inputMountPoint);
    throwIfCancelled();
    inputMounted = true;

    // 2. Open OPFS file handle for writing
    root = await navigator.storage.getDirectory();
    throwIfCancelled();
    const opfsFileHandle = await root.getFileHandle(outputFileName, { create: true });
    throwIfCancelled();
    syncHandle = await opfsFileHandle.createSyncAccessHandle();
    throwIfCancelled();

    // Truncate in case a file with the same name already existed in OPFS
    syncHandle.truncate(0);

    // 3. Run conversion using the dynamic format preset and bounded resources.
    outputMayExist = true;
    const exitCode = await instance.exec([
      "-threads",
      "1",
      "-i",
      virtualInputName,
      ...codecArgs,
      "-threads",
      "1",
      "-fs",
      String(MAX_VIDEO_OUTPUT_BYTES),
      virtualOutputName,
    ]);
    throwIfCancelled();
    if (exitCode !== 0) {
      throw new Error(`FFmpeg failed with exit code ${exitCode}`);
    }

    // 4. Stream output from MEMFS into OPFS in 4MB slices
    const outputData = (await instance.readFile(virtualOutputName)) as Uint8Array;
    throwIfCancelled();
    if (outputData.byteLength >= MAX_VIDEO_OUTPUT_BYTES) {
      throw new Error("Converted video reached the 256 MiB output limit.");
    }

    const CHUNK_SIZE = 4 * 1024 * 1024;

    for (let offset = 0; offset < outputData.byteLength; offset += CHUNK_SIZE) {
      throwIfCancelled();
      const slice = outputData.subarray(offset, offset + CHUNK_SIZE);
      syncHandle.write(slice, { at: writeOffset });
      writeOffset += slice.byteLength;
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }

    throwIfCancelled();
    syncHandle.flush();
    syncHandle.close();
    syncHandle = null;
  } catch (error) {
    if (!cancelRequested) console.log("Worker Error:\n", error);
    recordFailure(error);
  } finally {
    if (syncHandle) {
      try {
        syncHandle.close();
      } catch (error) {
        recordFailure(error);
      }
      syncHandle = null;
    }

    if (ffmpeg && !cancelRequested && inputMounted) {
      try {
        await ffmpeg.unmount(inputMountPoint);
      } catch (error) {
        recordFailure(error);
      }
    }
    if (ffmpeg && !cancelRequested && inputDirectoryCreated) {
      try {
        await ffmpeg.deleteDir(inputMountPoint);
      } catch (error) {
        recordFailure(error);
      }
    }
    if (ffmpeg && !cancelRequested && outputMayExist) {
      try {
        await ffmpeg.deleteFile(virtualOutputName);
      } catch (error) {
        recordFailure(error);
      }
    }

    if ((failureMessage !== null || cancelRequested) && root) {
      try {
        await root.removeEntry(outputFileName);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "NotFoundError")) {
          recordFailure(error);
        }
      }
    }
  }

  if (cancelRequested) {
    self.postMessage({ status: "cancelled" });
    return;
  }

  if (failureMessage !== null) {
    self.postMessage({
      status: "error",
      error: failureMessage,
    });
  } else {
    self.postMessage({
      status: "done",
      outputFileName,
      bytesWritten: writeOffset,
    });
  }
};
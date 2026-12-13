"use client";

import { MAX_VIDEO_OUTPUT_BYTES } from "./videoLimits";

const FormatsEnum = {
  avi: ["-c:v", "mpeg4", "-q:v", "6", "-c:a", "libmp3lame", "-q:a", "4"],
  wmv: [
    "-c:v",
    "wmv2",
    "-b:v",
    "3M",
    "-c:a",
    "wmav2",
    "-b:a",
    "128k",
    "-f",
    "asf",
  ],
  webm: [
    "-c:v",
    "libvpx-vp9",
    "-deadline",
    "realtime",
    "-cpu-used",
    "8",
    "-row-mt",
    "1",
    "-crf",
    "32",
    "-b:v",
    "0",
    "-c:a",
    "libopus",
    "-b:a",
    "128k",
    "-f",
    "webm",
    "-live",
    "1",
    "-cluster_time_limit",
    "2000",
    "-cluster_size_limit",
    "2097152",
  ],
  ogg: [
    "-c:v",
    "libtheora",
    "-q:v",
    "6",
    "-c:a",
    "libvorbis",
    "-q:a",
    "4",
    "-f",
    "ogg",
  ],
  mp4: [
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "frag_keyframe+empty_moov+default_base_moof",
    "-f",
    "mp4",
  ],
  mkv: [
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-live",
    "1",
    "-cluster_time_limit",
    "2000",
    "-cluster_size_limit",
    "2097152",
    "-f",
    "matroska",
  ],
  mov: [
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "frag_keyframe+empty_moov+default_base_moof",
    "-f",
    "mov",
  ],
  flv: [
    "-c:v",
    "flv",
    "-q:v",
    "5",
    "-c:a",
    "libmp3lame",
    "-q:a",
    "4",
    "-flvflags",
    "no_duration_filesize",
    "-f",
    "flv",
  ],
  // below is the 3gp file format
  gp: [
  "-c:v",
  "libx264",
  "-preset",
  "ultrafast",
  "-tune",
  "zerolatency",
  "-profile:v",
  "baseline",
  "-level",
  "3.0",
  "-crf",
  "28",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "aac",
  "-b:a",
  "128k",
  "-ar",
  "44100",
  "-ac",
  "2",
  "-movflags",
  "frag_keyframe+empty_moov+default_base_moof",
  "-f",
  "3gp",
]
} as const;


function getCodec(videoFormat: string) {
  switch (videoFormat) {

    case "avi":
      return FormatsEnum.avi;

    case "webm":
      return FormatsEnum.webm;

    case "ogg":
      return FormatsEnum.ogg;

    case "mp4":
      return FormatsEnum.mp4;

    case "mkv":
      return FormatsEnum.mkv;

    case "mov":
      return FormatsEnum.mov;

    case "wmv":
      return FormatsEnum.wmv;

    case "flv":
      return FormatsEnum.flv;

    case "3gp":
      return FormatsEnum.gp;

    default:
      return undefined;
  }
} //end of get codec

async function removeTemporaryOutput(outputName: string) {
  const root = await navigator.storage.getDirectory();
  try {
    await root.removeEntry(outputName);
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") return;
    throw error;
  }
}

async function removeExpiredTemporaryOutputs() {
  const root = await navigator.storage.getDirectory();
  const expirationTime = Date.now() - 24 * 60 * 60 * 1000;

  for await (const [name, entry] of root.entries()) {
    if (!name.startsWith("output-") || entry.kind !== "file") continue;
    const file = await (entry as FileSystemFileHandle).getFile();
    if (file.lastModified < expirationTime) {
      await removeTemporaryOutput(name);
    }
  }
}

type ConvertWorkerResponse =
  | { status: "progress"; progress: number }
  | { status: "done"; outputFileName: string; bytesWritten: number }
  | { status: "cancelled" }
  | { status: "error"; error: string };

async function ConvertVideo(
  signal: AbortSignal,
  videoFile: File,
  outputFormat: string,
  setLoadPercentage: (value: number) => void,
  setLoadAction: (value: string) => void,
) {
  const outputName = `output-${crypto.randomUUID()}.${outputFormat}`;

  const codec = getCodec(outputFormat);

  if (!codec) throw new Error("Invalid video Format!...");
  if (typeof window === "undefined") throw new Error("Video conversion can only run in the browser.");

  const createAbortError = () =>
    new DOMException("Video conversion was cancelled.", "AbortError");

  const throwIfAborted = () => {
    if (signal.aborted) throw createAbortError();
  };

  try {
    await removeExpiredTemporaryOutputs();
  } catch (error) {
    console.error("Failed to remove expired temporary video outputs:", error);
  }

  throwIfAborted();

  const { quota, usage } = await navigator.storage.estimate();
  throwIfAborted();
  if (
    quota === undefined ||
    usage === undefined ||
    !Number.isFinite(quota) ||
    !Number.isFinite(usage)
  ) {
    throw new Error("Missing or invalid storage estimate.");
  }

  if (quota - usage < MAX_VIDEO_OUTPUT_BYTES) {
    throw new Error("Not enough storage space for video output.");
  }
  
  const worker = new Worker(new URL("./convertor-worker.ts", import.meta.url), {
    type: "module",
  });

  return new Promise((resolve, reject) => {
    let settled = false;

    const handleAbort = () => {
      if (settled) return;
      setLoadAction("Cancelling conversion...");
      worker.postMessage({ type: "cancel" });
    };

    const terminateWorker = () => {
      signal.removeEventListener("abort", handleAbort);
      worker.terminate();

    };
    const rejectWithCleanup = async (failure: Error) => {
      if (settled) return;
      settled = true;
      terminateWorker();

      try {
        await removeTemporaryOutput(outputName);
      } catch (cleanupError) {
        const cleanupMessage =
          cleanupError instanceof Error ? cleanupError.message : String(cleanupError);
        const message = `${failure.message}; failed to remove temporary output: ${cleanupMessage}`;
        failure = failure.name === "AbortError" ? new DOMException(message, "AbortError") : new Error(message);
      }

      setLoadAction(
        failure.name === "AbortError"
          ? "Conversion cancelled."
          : "Converting Failed!...",
      );
      reject(failure);
    };

    worker.onerror = async (event) => {
      const failure = signal.aborted
        ? createAbortError()
        : event.error instanceof Error
          ? event.error
          : new Error(event.message || "Video conversion worker failed.");
      await rejectWithCleanup(failure);
    };

    worker.onmessage = async ({ data }: MessageEvent<ConvertWorkerResponse>) => {
      if (data.status === "progress") {
        if (!signal.aborted) {
          setLoadPercentage(Math.round(data.progress * 100));
        }
        return;
      }

      if (data.status === "cancelled" || signal.aborted) {
        await rejectWithCleanup(createAbortError());
        return;
      }

      if (data.status === "error") {
        await rejectWithCleanup(new Error(data.error));
        return;
      }

      try {
        const root = await navigator.storage.getDirectory();
        throwIfAborted();
        const handle = await root.getFileHandle(data.outputFileName);
        const convertedFile = await handle.getFile();
        throwIfAborted();

        const url = URL.createObjectURL(convertedFile);
        try {
          const link = document.createElement("a");
          link.href = url;
          link.download = data.outputFileName;
          link.click();


        } finally {
          setTimeout(() => URL.revokeObjectURL(url), 0);
        }
      } catch (error) {
        const failure =
          error instanceof Error ? error : new Error(String(error));
        await rejectWithCleanup(failure);
        return;
      }

      settled = true;
      terminateWorker();
      setLoadAction("Done");
      resolve("success");
    };

    signal.addEventListener("abort", handleAbort, { once: true });
    setLoadAction("Converting video File!...");
    worker.postMessage({
      type: "convert",
      inputFile: videoFile,
      codecArgs: codec,
      outputFileName: outputName,
      targetFormat: outputFormat,
    });
    if (signal.aborted) handleAbort();
  });
}

export { getCodec, ConvertVideo };
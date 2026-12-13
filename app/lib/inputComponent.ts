
function captureVideoFrame(
  file: File,
  signal?: AbortSignal,
): Promise<{ blob: Blob; url: string } | null> {
  const video = document.createElement("video");
  const sourceUrl = URL.createObjectURL(file);

  return new Promise((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      clearTimeout(timeout);
      video.onloadeddata = null;
      video.onseeked = null;
      video.onerror = null;
      signal?.removeEventListener("abort", abort);
      video.pause();
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(sourceUrl);
    };

    const finish = (error?: Error, frame?: { blob: Blob; url: string }) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else if (frame) resolve(frame);
      else resolve(null);
    };

    const capture = () => {
      if (settled) return;

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context || video.videoWidth === 0 || video.videoHeight === 0) {
        finish(new Error("Unable to capture a frame from this video."));
        return;
      }

      const scale = Math.min(
        1,
        640 / video.videoWidth,
        360 / video.videoHeight,
      );
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (settled) return;
        if (!blob) {
          finish(new Error("Unable to capture a frame from this video."));
          return;
        }
        finish(undefined, { blob, url: URL.createObjectURL(blob) });
      });
    };

    const timeout = setTimeout(
      () => finish(new Error("Timed out while decoding the selected video.")),
      20_000,
    );
    const abort = () =>
      finish(new DOMException("Video frame capture was cancelled.", "AbortError"));

    if (signal?.aborted) {
      abort();
      return;
    }
    signal?.addEventListener("abort", abort, { once: true });

    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";

    video.onerror = () =>
      finish(new Error("The selected video could not be decoded."));
    video.onloadeddata = () => {
      const previewTime =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.min(2, video.duration / 2)
          : 0;

      if (previewTime > 0 && video.currentTime !== previewTime) {
        video.onseeked = capture;
        video.currentTime = previewTime;
        return;
      }

      capture();
    };
    video.src = sourceUrl;
  });
  
} //end of capture video frame function

export { captureVideoFrame }
import { expect, test } from "@playwright/test";
import { UploadQuota } from "../../cloudflare/upload-quota/index.js";

test("reschedules failed object deletion with its retained key", async () => {
  const now = Date.now();
  const upload = {
    fileName: "source-video.mp4",
    bytes: 128,
    expiresAt: now - 1,
  };
  const uploads = { reservation: upload };
  let scheduledAlarm = 0;
  const state = {
    storage: {
      get: async (key: string) => (key === "uploads" ? uploads : undefined),
      put: async () => {},
      setAlarm: async (timestamp: number) => {
        scheduledAlarm = timestamp;
      },
      deleteAlarm: async () => {
        scheduledAlarm = 0;
      },
    },
  };
  const worker = new UploadQuota(state, {
    VIDEO_BUCKET: {
      delete: async (fileName: string) => {
        expect(fileName).toBe(upload.fileName);
        throw new Error("Temporary R2 deletion failure");
      },
    },
  });

  await worker.alarm();

  expect(uploads.reservation.fileName).toBe("source-video.mp4");
  expect(uploads.reservation.expiresAt).toBeGreaterThan(now);
  expect(scheduledAlarm).toBe(uploads.reservation.expiresAt);
});

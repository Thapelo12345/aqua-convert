import { expect, test } from "@playwright/test";
import worker, { UploadQuota } from "../../cloudflare/upload-quota/index.js";

test("admits one pre-body upload and reconciles its exact size", async () => {
  const stored = new Map<string, unknown>();
  const state = {
    storage: {
      get: async (key: string) => stored.get(key),
      put: async (
        keyOrEntries: string | Record<string, unknown>,
        value?: unknown,
      ) => {
        if (typeof keyOrEntries === "string") {
          stored.set(keyOrEntries, value);
        } else {
          for (const [key, entry] of Object.entries(keyOrEntries)) {
            stored.set(key, entry);
          }
        }
      },
      setAlarm: async () => {},
      deleteAlarm: async () => {},
    },
  };
  const quota = new UploadQuota(state, {
    VIDEO_BUCKET: { delete: async () => {} },
  });
  const env = {
    UPLOAD_QUOTA_SECRET: "test-secret",
    UPLOAD_QUOTA: {
      idFromName: () => "test",
      get: () => ({
        fetch: (url: string, init: RequestInit) =>
          quota.fetch(new Request(url, init)),
      }),
    },
  };
  const request = (action: string, payload: Record<string, string | number>) =>
    new Request(`https://upload-quota.internal/${action}`, {
      method: "POST",
      headers: { Authorization: "Bearer test-secret" },
      body: JSON.stringify(payload),
    });

  const admission = await worker.fetch(
    request("admit", { ip: "203.0.113.7" }),
    env,
  );
  expect(admission.status).toBe(200);
  const admitted: unknown = await admission.json();
  if (
    typeof admitted !== "object" ||
    admitted === null ||
    !("reservationId" in admitted) ||
    typeof admitted.reservationId !== "string"
  ) {
    throw new Error("Missing admission reservation ID.");
  }

  const concurrentAdmission = await worker.fetch(
    request("admit", { ip: "203.0.113.7" }),
    env,
  );
  expect(concurrentAdmission.status).toBe(429);

  const reconciliation = await worker.fetch(
    request("reconcile", {
      ip: "203.0.113.7",
      reservationId: admitted.reservationId,
      fileName: "source-video.mp4",
      bytes: 128,
    }),
    env,
  );
  expect(reconciliation.status).toBe(200);

  const uploads = stored.get("uploads") as Record<
    string,
    { bytes: number; fileName: string; status: string }
  >;
  expect(uploads[admitted.reservationId]).toMatchObject({
    bytes: 128,
    fileName: "source-video.mp4",
    status: "reserved",
  });
});

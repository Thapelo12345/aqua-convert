import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import {
  cleanupVideoUpload,
  parseVideoUpload,
} from "../../app/lib/streamingVideoUpload";

function createVideoRequest(contents: string) {
  const boundary = "video-upload-boundary";
  const body = [
    `--${boundary}\r\n`,
    'Content-Disposition: form-data; name="video"; filename="clip.mp4"\r\n',
    "Content-Type: video/mp4\r\n\r\n",
    contents,
    `\r\n--${boundary}--\r\n`,
  ].join("");

  return new Request("http://localhost/api/video-processing", {
    method: "PUT",
    headers: {
      "content-type": `multipart/form-data; boundary=${boundary}`,
    },
    body,
  });
}

test("streams valid video uploads to temporary storage", async () => {
  const upload = await parseVideoUpload(createVideoRequest("1234"), 4);
  try {
    expect(upload.size).toBe(4);
    expect(await readFile(upload.tempFilePath, "utf8")).toBe("1234");
  } finally {
    await cleanupVideoUpload(upload);
  }
});

test("rejects multipart video data over the streamed size limit", async () => {
  const request = createVideoRequest("12345");
  expect(request.headers.has("content-length")).toBe(false);

  await expect(parseVideoUpload(request, 4)).rejects.toMatchObject({
    status: 413,
  });
});

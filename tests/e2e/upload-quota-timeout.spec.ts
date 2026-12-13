import { createServer } from "node:http";
import { expect, test } from "@playwright/test";
import { uploadQuotaRequest } from "../../app/lib/uploadQuota";

test("quota request deadline covers response and response-body reads", async () => {
  test.setTimeout(30_000);
  const originalEndpoint = process.env.UPLOAD_QUOTA_URL;
  const originalSecret = process.env.UPLOAD_QUOTA_SECRET;
  const server = createServer((request, response) => {
    if (request.url === "/commit") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.write('{"reservationId":');
    }
  });

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Could not determine quota test server address.");
    }
    process.env.UPLOAD_QUOTA_URL = `http://127.0.0.1:${address.port}`;
    process.env.UPLOAD_QUOTA_SECRET = "test-quota-secret";

    await expect(uploadQuotaRequest("reserve", {})).rejects.toBeTruthy();

    const response = await uploadQuotaRequest("commit", {});
    await expect(response.json()).rejects.toBeTruthy();
  } finally {
    if (originalEndpoint === undefined) delete process.env.UPLOAD_QUOTA_URL;
    else process.env.UPLOAD_QUOTA_URL = originalEndpoint;
    if (originalSecret === undefined) delete process.env.UPLOAD_QUOTA_SECRET;
    else process.env.UPLOAD_QUOTA_SECRET = originalSecret;
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

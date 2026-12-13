import { createServer, type ServerResponse } from "node:http";
import { expect, test } from "@playwright/test";
import { postHistoryRequest } from "../../app/lib/postHistoryRequest";

test("history request deadline covers a stalled response body", async () => {
  test.setTimeout(30_000);
  let stalledResponse: ServerResponse | undefined;
  let responseStarted = () => {};
  const headersSent = new Promise<void>((resolve) => {
    responseStarted = resolve;
  });
  const server = createServer((_request, response) => {
    stalledResponse = response;
    response.writeHead(200, { "Content-Type": "application/json" });
    response.write('{"message":');
    responseStarted();
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  try {
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Could not determine history test server address.");
    }

    const startedAt = Date.now();
    const request = postHistoryRequest(
      `http://127.0.0.1:${address.port}/history`,
      { file: "test" },
    );
    await headersSent;
    await expect(request).rejects.toMatchObject({ name: "AbortError" });
    expect(Date.now() - startedAt).toBeGreaterThanOrEqual(9_000);
  } finally {
    if (stalledResponse && !stalledResponse.writableEnded) {
      stalledResponse.end();
    }
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

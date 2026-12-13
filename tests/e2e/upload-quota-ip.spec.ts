import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";
import { getUploadCallerIp } from "../../app/lib/uploadQuota";

test("production quota identity requires a valid trusted-proxy signature", async () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalProxySecret = process.env.UPLOAD_QUOTA_PROXY_SECRET;
  const secret = "test-proxy-secret";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const ip = "203.0.113.7";
  const signature = createHmac("sha256", secret)
    .update(`upload-caller-ip\n${timestamp}\n${ip}`)
    .digest("base64url");

  try {
    Reflect.set(process.env, "NODE_ENV", "production");
    process.env.UPLOAD_QUOTA_PROXY_SECRET = secret;

    const trustedRequest = new Request("https://example.test", {
      headers: {
        "x-upload-caller-ip": ip,
        "x-upload-caller-timestamp": timestamp,
        "x-upload-caller-signature": signature,
        "x-forwarded-for": "198.51.100.4",
      },
    });
    expect(getUploadCallerIp(trustedRequest)).toBe(ip);

    const untrustedRequest = new Request("https://example.test", {
      headers: {
        "x-upload-caller-ip": "198.51.100.4",
        "cf-connecting-ip": "198.51.100.4",
        "x-real-ip": "198.51.100.5",
        "x-forwarded-for": "198.51.100.6",
      },
    });
    expect(getUploadCallerIp(untrustedRequest)).toBeNull();
  } finally {
    if (originalNodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Reflect.set(process.env, "NODE_ENV", originalNodeEnv);
    if (originalProxySecret === undefined) {
      delete process.env.UPLOAD_QUOTA_PROXY_SECRET;
    } else {
      process.env.UPLOAD_QUOTA_PROXY_SECRET = originalProxySecret;
    }
  }
});

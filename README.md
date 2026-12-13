This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## End-to-end tests

Install the Playwright browser once:

```bash
npm exec playwright install chromium
```

Run the end-to-end tests:

```bash
npm run test:e2e
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Upload quotas

The video upload route requires the Cloudflare upload-quota Worker in
`cloudflare/upload-quota`. It enforces up to 1,000 upload attempts per hour
and 3 GiB of retained uploads per client IP. Successfully uploaded objects are
scheduled for deletion one hour after upload. If an expired object cannot be
deleted, it remains charged against the quota and deletion is retried.
After a URL-signing failure, the route requests cancellation using the
reservation ID; the Durable Object retains the object key and schedules another
deletion attempt if R2 does not delete it immediately.

Before deploying the Worker, replace `REPLACE_WITH_CLOUDFLARE_BUCKET_NAME` in
`cloudflare/upload-quota/wrangler.toml` with the same R2 bucket configured by
`CLOUDFLARE_BUCKET_NAME`. From that directory, run `npx wrangler deploy`, then
`npx wrangler secret put UPLOAD_QUOTA_SECRET`. Configure the application with
`UPLOAD_QUOTA_URL` set to the deployed Worker URL and `UPLOAD_QUOTA_SECRET` set
to the same secret. Uploads fail closed until the quota service is configured.
In production, upload quota identity is accepted only from a trusted ingress
that signs the caller IP. Configure `UPLOAD_QUOTA_PROXY_SECRET` on both the app
and ingress. For each request, ingress must derive the IP from the connected
client, discard any incoming values for the three `x-upload-caller-*` headers,
and set `x-upload-caller-ip` to that value. It must set
`x-upload-caller-timestamp` to the current Unix time in seconds, and set
`x-upload-caller-signature` to the unpadded base64url HMAC-SHA256 of
`upload-caller-ip\n<timestamp>\n<ip>`. Signatures expire after 60 seconds.
Protect the origin from direct access as defense in depth. Requests without a
valid signature fail closed and do not receive a quota identity.
The quota Worker admits at most one body-staging upload per IP at a time, before
the route parses the multipart body. It then reconciles the reservation to the
exact file size and applies the existing 3 GiB retained-storage limit. The
hourly attempt limit is counted at admission.
Quota requests, including their response-body reads, have a 10-second
deadline. A timeout fails the upload closed and still triggers temporary-upload
cleanup.

Apply the completed-object lifecycle rule to that dedicated video bucket from
`cloudflare/upload-quota`:

```bash
npx wrangler r2 bucket lifecycle set <BUCKET_NAME> --file r2-lifecycle.json
npx wrangler r2 bucket lifecycle list <BUCKET_NAME>
```

The empty prefix applies this completed-object deletion rule to every object in
the dedicated video bucket; it is separate from incomplete-multipart cleanup.
R2 processes lifecycle deletions asynchronously, typically within 24 hours
after the one-hour expiration time, while the quota Worker continues its
existing one-hour cleanup. The `set` command replaces the bucket's lifecycle
configuration, so merge this rule with any existing lifecycle rules before
applying it.

The video-processing route streams multipart uploads to temporary storage
before uploading them to R2. Each video is limited to 2 GiB, so the server
needs enough writable temporary storage for an upload and concurrent requests.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

import { expect, test, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { resolve } from "node:path";

async function createPdfUpload(name: string) {
  const document = await PDFDocument.create();
  document.addPage();

  return {
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from(await document.save()),
  };
}

async function createImageHeavyPdf(page: Page, name: string) {
  const jpegBase64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1600;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is unavailable");

    const image = context.createImageData(canvas.width, canvas.height);
    let seed = 17;
    for (let index = 0; index < image.data.length; index += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      image.data[index] = seed >>> 24;
      image.data[index + 1] = seed >>> 16;
      image.data[index + 2] = seed >>> 8;
      image.data[index + 3] = 255;
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL("image/jpeg", 0.98).split(",")[1];
  });

  const pdfDoc = await PDFDocument.create();
  const image = await pdfDoc.embedJpg(Buffer.from(jpegBase64, "base64"));
  const pdfPage = pdfDoc.addPage([612, 792]);
  pdfPage.drawImage(image, { x: 0, y: 0, width: 612, height: 792 });

  return {
    name,
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdfDoc.save()),
  };
}

test.describe("AquaConvertor", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    let targetFormat = "webm";
    await expect
      .poll(
        async () => {
          const format = page.locator("select.format-select");
          await format.selectOption(targetFormat);
          targetFormat = targetFormat === "webm" ? "mp4" : "webm";
          return format.getAttribute("data-format");
        },
        { timeout: 120_000 },
      )
      .toBe("webm");

    const format = page.locator("select.format-select");
    await format.selectOption("mp4");
    await expect(format).toHaveAttribute("data-format", "mp4");
  });

  test("renders the converter tools and footer", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("AquaConvertor");
    await expect(page.getByRole("button", { name: "Convert" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Combine Pdfs" }),
    ).toBeVisible();
    await expect(page.getByText("Video Converter")).toBeVisible();
    await expect(page.getByText("Compress PDF", { exact: true })).toBeVisible();
  });

  test("changes the selected video output format", async ({ page }) => {
    const format = page.locator("select.format-select");

    await expect(format).toHaveValue("mp4");
    await format.selectOption("webm");
    await expect(format).toHaveValue("webm");
    await expect(format).toHaveAttribute("data-format", "webm");

    await page
      .locator('input[type="file"][accept="video/*"]')
      .setInputFiles(resolve(process.cwd(), "public", "video", "aqua_background.mp4"));
    await expect(page.getByRole("img", { name: "Video preview" })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("previews a selected PDF and clears it", async ({ page }) => {
    const file = await createPdfUpload("sample-document.pdf");
    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles(file);

    await expect(
      page.getByRole("img", { name: "Image preview" }),
    ).toHaveAttribute("src", "/icons/pdf.png");
    await expect(page.getByText(file.name)).toBeVisible();

    await page
      .getByRole("button", { name: "Clear", exact: true })
      .first()
      .click();
    await expect(page.getByText(file.name)).toHaveCount(0);
    await expect(
      page.getByText("Drag and drop some files here", { exact: false }).first(),
    ).toBeVisible();
  });

  test("compresses and downloads a selected PDF", async ({
    page,
  }) => {
    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles(await createPdfUpload("compress-me.pdf"));

    await page.getByRole("button", { name: "Compress", exact: true }).click();

    const dialog = page.locator("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("select")).toHaveValue("");

    await dialog.locator("select").selectOption("balanced");
    const downloadButton = page.getByRole("button", {
      name: "Download",
      exact: true,
    });
    await expect(downloadButton).toBeVisible({ timeout: 60_000 });

    const downloadEvent = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe("compressedPdf.pdf");
  });

  test("compresses an image-heavy PDF using the local worker without CDN access", async ({
    page,
  }) => {
    const blockedCdnRequests: string[] = [];
    await page.route("https://cdn.jsdelivr.net/**", async (route) => {
      blockedCdnRequests.push(route.request().url());
      await route.abort();
    });

    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles(await createImageHeavyPdf(page, "image-heavy.pdf"));

    const localWorkerResponse = page.waitForResponse((response) =>
      response.url().endsWith("/pdf.js/pdf.worker.min.mjs"),
    );
    await page.getByRole("button", { name: "Compress", exact: true }).click();
    const dialog = page.locator("dialog");
    await dialog.locator("select").selectOption("balanced");

    expect((await localWorkerResponse).ok()).toBe(true);
    await expect(
      page.getByRole("button", { name: "Download", exact: true }),
    ).toBeVisible({ timeout: 60_000 });
    expect(blockedCdnRequests).toEqual([]);
  });

  test("combines selected PDFs and downloads the result", async ({ page }) => {
    const files = await Promise.all([
      createPdfUpload("first.pdf"),
      createPdfUpload("second.pdf"),
    ]);

    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles(files);
    await expect(page.getByText("first.pdf")).toBeVisible();
    await expect(page.getByText("second.pdf")).toBeVisible();

    await page.getByRole("button", { name: "Combine Pdfs" }).click();
    const downloadButton = page.getByRole("button", {
      name: "Download",
      exact: true,
    });
    await expect(downloadButton).toBeVisible();

    const downloadEvent = page.waitForEvent("download");
    await downloadButton.click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe("converted.pdf");
  });

  test("previews an image and downloads its PDF archive", async ({ page }) => {
    const pngBase64 = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 2;
      canvas.height = 2;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");
      context.fillStyle = "#00ffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/png").split(",")[1];
    });
    const image = {
      name: "sample-image.png",
      mimeType: "image/png",
      buffer: Buffer.from(pngBase64, "base64"),
    };

    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles(image);

    await expect(
      page.getByRole("img", { name: "Image preview" }),
    ).toHaveAttribute("src", "/icons/3d-photo.png");
    await expect(page.getByText(image.name)).toBeVisible();

    const downloadEvent = page.waitForEvent("download");
    await page.getByRole("button", { name: "Image to Pdf" }).click();
    const download = await downloadEvent;
    expect(download.suggestedFilename()).toBe("all_my_files.zip");
  });
});

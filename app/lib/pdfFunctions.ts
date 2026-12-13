// "use client";
import { PDFDocument } from "pdf-lib";
import imageCompression from "browser-image-compression";
import { compress } from "@quicktoolsone/pdf-compress";

async function convertImageToPdf(imageFile: File | null,) {
  if (imageFile == null) {
    alert("No file selected!.");
    return;
  }

  const tempArr = imageFile?.type.split("/");
  if (tempArr == undefined) {
    alert("No file found!");
    return;
  }
  const lastElement = tempArr[tempArr.length - 1];

  if (lastElement == "pdf") {
    alert("You cant convert a pdf to pdf!.");
    return;
  }

  const isHeic =
    imageFile.type === "image/heic" ||
    imageFile.type === "image/heif" ||
    /\.(heic|heif)$/i.test(imageFile.name);
  if (isHeic) {
    try {
      const decodedImage = await createImageBitmap(imageFile);
      decodedImage.close();
    } catch {
      throw new Error("This browser cannot decode HEIC/HEIF images.");
    }
  }

  const compressImage = await imageCompression(imageFile, {
    maxSizeMB: 0.2,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: imageFile.type === "image/png" ? "image/png" : "image/jpeg",
  });

  const pdfDoc = await PDFDocument.create();
  const imageBytes = await compressImage.arrayBuffer();
  const image =
    compressImage.type === "image/png"
      ? await pdfDoc.embedPng(imageBytes)
      : await pdfDoc.embedJpg(imageBytes);

  // sizing the image
  const { width, height } = image.scale(1);
  const page = pdfDoc.addPage([width, height]);

  page.drawImage(image, { x: 0, y: 0, width, height });

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
} //end of convert odf to Image

function DownloadPdf(Pdf: File) {
  const url = URL.createObjectURL(Pdf);
  const a = document.createElement("a");
  a.href = url;
  a.download = Pdf.name || "new-pdf-file.pdf";

  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
} //end of download of pdf

async function mergePdf(pdfs: File[]) {
  if (pdfs.length === 0) {
    throw new Error("No PDF files provided.");
  }

  const combinedPdf = await PDFDocument.create();

  for (const file of pdfs) {
    // reading pdf
    const pdfBytes = await file.arrayBuffer();

    // load to the exicistingnpdf
    const pdf = await PDFDocument.load(pdfBytes);

    // copying all pages form the current pdf to the main
    const copied = await combinedPdf.copyPages(pdf, pdf.getPageIndices());
    copied.forEach((page) => combinedPdf.addPage(page));
  } //end of 4 loop

  // Serialize the combied pdf to bytes
  const combinedPdfPages = await combinedPdf.save();

  return new Blob([combinedPdfPages as BlobPart], { type: "application/pdf" });

} //end of combine pdf files function

async function compressPdf(
  pdf: File,
  compression: "lossless" | "balanced" | "max",
  getPercent:(value: number)=> void
) {
  
  const arrayBuffer = await pdf.arrayBuffer(); //i am reading the file

  const result = await compress(arrayBuffer, {
    preset: compression, // 'lossless' | 'balanced' | 'max'
    onProgress: (event) => {
      getPercent(event.progress)
    },
  });

  const compressedBuffer = result.pdf; 
  return new Blob([compressedBuffer], { type: 'application/pdf' });
} //end of compress pdf function

export { convertImageToPdf, DownloadPdf, mergePdf, compressPdf }

import { Metadata } from "next";
import App from "./app";

export const metadata: Metadata = {
  metadataBase: new URL("https://aqua-convert.vercel.app/"),
  title: "Convert Files Online | Aqua Convert",
  description:
    "Convert videos, images, and PDFs online in seconds. Fast, simple file conversion with Aqua Convert.",
  keywords: ["convert", "merge", "pdf", "videos", "compress", "image to pdf", "merge pdf"],
  applicationName: "Aqua convert",
  alternates: { canonical: "https://aqua-convert.vercel.app/" },
  openGraph: {
    title: "Convert Files Online with Aqua Convert",
    description:
      "Convert videos, images, and PDFs online in seconds. Fast, simple file conversion with Aqua Convert.",
    url: "https://aqua-convert.vercel.app/",
    siteName: "Aqua-convert",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aqua Convert: convert files online. Video, image, and PDF tools. Start converting.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Convert Files Online | Aqua Convert",
    description:
      "Convert videos, images, and PDFs online in seconds. Fast, simple file conversion with Aqua Convert.",
    images: [
      {
        url: "/og-image.png",
        alt: "Aqua Convert: convert files online. Video, image, and PDF tools. Start converting.",
      },
    ],
  },
  robots: { 
    index: true,
    follow: true,
  googleBot:{
    index: true,
    follow: true,
    "max-snippet": -1,
    "max-image-preview": "large"
  }
},

}

export default function Home() {
  return (
      <App />
  );
}
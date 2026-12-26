import { Metadata } from "next";
import App from "./app";

export const metadata: Metadata = {
  metadataBase: new URL("https://aqua-convert.vercel.app/"),
  title:"Aqua Convert - website aqua-convert.vercel.app",
  description: "Aqua Convert is your all-in-one online file conversion tool. Convert videos between MP4, AVI, 3GP and other formats, transform images into PDF documents, merge multiple PDFs, and compress PDF files effortlessly. Fast, simple, and reliable file conversion in one place.",
  keywords: ["convert", "merge", "pdf", "videos", "compress", "image to pdf", "merge pdf"],
  applicationName: "Aqua convert",
  alternates: { canonical: "https://aqua-convert.vercel.app/" },
  openGraph: {
    title:"Aqua Convert - aqua-convert.vercel.app",
    description: "Aqua Convert is your all-in-one online file conversion tool. Convert videos between MP4, AVI, 3GP and other formats, transform images into PDF documents, merge multiple PDFs, and compress PDF files effortlessly. Fast, simple, and reliable file conversion in one place.",
    url: "https://aqua-convert.vercel.app/",
    siteName: "Aqua-convert",
    type: "website",
    images: ["/icons/AquaConvert Glossy Conversion Logo.png"], // 1200 x 630, in /public
  },
  twitter: {
    card: "summary_large_image",
    title: "Aqua Convert",
    description: "Aqua Convert is your all-in-one online file conversion tool. Convert videos between MP4, AVI, 3GP and other formats, transform images into PDF documents, merge multiple PDFs, and compress PDF files effortlessly. Fast, simple, and reliable file conversion in one place.",
    images: ["/icons/AquaConvert Glossy Conversion Logo.png"],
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
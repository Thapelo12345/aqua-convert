import type { Metadata } from "next";
import { Barlow } from "next/font/google";

import "./global.css";

const barlow = Barlow({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AquaConvert",
  description: "Convert images, PDFs, videos, and other documents",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={barlow.className}>
       
          {children}
      </body>
    </html>
  );
}

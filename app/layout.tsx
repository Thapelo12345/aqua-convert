import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import "./global.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aqua-convert.vercel.app/"),
  title: { default: "Aqua Convert", template: "%s | Aqua convert" },
  description: "Convert videos, images, and PDFs online in seconds. Fast, simple file conversion with Aqua Convert.",
};

const barlow = Barlow({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});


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
